export type LearningSnapshot = { lessons: number[]; answers: Record<string, Record<string, string>>; guides: string[] }
export const learningKeys = ['cyvora.academy.v7', 'cyvora.learning-lab.1', 'cyvora.guide.saves'] as const
function object(v: unknown): v is Record<string, unknown> { return !!v && typeof v === 'object' && !Array.isArray(v) }
export function decodeLearning(value: unknown): LearningSnapshot {
  if (!object(value) || JSON.stringify(value).length > 100000) throw Error('Invalid learning snapshot.')
  const {lessons, answers, guides} = value
  if (!Array.isArray(lessons) || lessons.length > 54 || !lessons.every(n => Number.isInteger(n) && n >= 0 && n < 54)) throw Error('Invalid lesson IDs.')
  if (!Array.isArray(guides) || guides.length > 49 || !guides.every(s => typeof s === 'string' && s.length > 0 && s.length <= 300)) throw Error('Invalid saved guides.')
  if (!object(answers) || Object.keys(answers).length > 3) throw Error('Invalid scenario progress.')
  const clean: Record<string, Record<string, string>> = {}
  const safe = (s: string) => /^[a-z0-9][a-z0-9_-]{0,99}$/i.test(s) && !['__proto__', 'constructor', 'prototype'].includes(s)
  for (const [scenario, steps] of Object.entries(answers)) {
    if (!safe(scenario) || !object(steps) || Object.keys(steps).length > 20) throw Error('Invalid scenario progress.')
    clean[scenario] = {}
    for (const [step, answer] of Object.entries(steps)) {
      if (!safe(step) || typeof answer !== 'string' || !safe(answer)) throw Error('Invalid scenario answer.')
      clean[scenario][step] = answer
    }
  }
  return {lessons: [...new Set(lessons)].sort((a,b)=>a-b), answers: clean, guides: [...new Set(guides)].sort()}
}
export function readLearning(storage: Pick<Storage, 'getItem'>): LearningSnapshot {
  return decodeLearning({lessons: JSON.parse(storage.getItem(learningKeys[0]) || '[]'), answers: JSON.parse(storage.getItem(learningKeys[1]) || '{}'), guides: JSON.parse(storage.getItem(learningKeys[2]) || '[]')})
}
export function mergeLearning(local: LearningSnapshot, remote: LearningSnapshot): LearningSnapshot {
  const a = decodeLearning(local), b = decodeLearning(remote)
  for (const [scenario, steps] of Object.entries(b.answers)) {
    a.answers[scenario] ??= {}
    for (const [step, answer] of Object.entries(steps)) {
      if (a.answers[scenario][step] && a.answers[scenario][step] !== answer) throw Error('Different answers exist for the same scenario. Export both copies before resolving; nothing was overwritten.')
      a.answers[scenario][step] = answer
    }
  }
  return decodeLearning({...a, lessons: [...new Set([...a.lessons, ...b.lessons])], guides: [...new Set([...a.guides, ...b.guides])]})
}
export function writeLearning(storage: Pick<Storage, 'getItem'|'setItem'|'removeItem'>, snapshot: LearningSnapshot) {
  const v = decodeLearning(snapshot), old = learningKeys.map(k=>storage.getItem(k))
  try { [v.lessons,v.answers,v.guides].forEach((data,i)=>storage.setItem(learningKeys[i], JSON.stringify(data))) }
  catch {
    let restored = true
    old.forEach((data,i)=>{try {if(data===null)storage.removeItem(learningKeys[i]);else storage.setItem(learningKeys[i],data)} catch {restored=false}})
    throw Error(restored ? 'Device storage failed. Previous progress restored.' : 'Device storage failed. Keep your export; some progress could not be restored.')
  }
}
