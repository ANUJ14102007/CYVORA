export type LegacyProgress = {lessons:string[];scenarios:string[];review:string[];days:number[];track:number}
export type LearningSnapshot = { lessons: number[]; answers: Record<string, Record<string, string>>; guides: string[];legacy?:LegacyProgress;decisions?:Record<string,number> }
export const learningKeys = ['cyvora.academy.v7', 'cyvora.learning-lab.1', 'cyvora.guide.saves', 'cyvora.learn.v1', 'cyvora.decisions.1'] as const
function object(v: unknown): v is Record<string, unknown> { return !!v && typeof v === 'object' && !Array.isArray(v) }
export function decodeLearning(value: unknown): LearningSnapshot & {legacy:LegacyProgress;decisions:Record<string,number>} {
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
  const legacy=value.legacy??{lessons:[],scenarios:[],review:[],days:[],track:-1}, decisions=value.decisions??{}
  if(!object(legacy)||![-1,0,1,2].includes(legacy.track as number)||!Array.isArray(legacy.days)||legacy.days.length>3660||!legacy.days.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100000))throw Error('Invalid workspace learning progress.')
  for(const field of ['lessons','scenarios','review'])if(!Array.isArray(legacy[field])||legacy[field].length>18||!legacy[field].every(v=>typeof v==='string'&&safe(v)))throw Error('Invalid workspace lesson IDs.')
  if(!object(decisions)||Object.keys(decisions).length>6||!Object.entries(decisions).every(([k,v])=>safe(k)&&[0,1,2,3].includes(v as number)))throw Error('Invalid decision scores.')
  return {legacy:legacy as LegacyProgress,decisions:decisions as Record<string,number>,lessons: [...new Set(lessons)].sort((a,b)=>a-b), answers: clean, guides: [...new Set(guides)].sort()}
}
export function readLearning(storage: Pick<Storage, 'getItem'>): LearningSnapshot {
  return decodeLearning({lessons: JSON.parse(storage.getItem(learningKeys[0]) || '[]'), answers: JSON.parse(storage.getItem(learningKeys[1]) || '{}'), guides: JSON.parse(storage.getItem(learningKeys[2]) || '[]'),legacy:JSON.parse(storage.getItem(learningKeys[3])||'null'),decisions:JSON.parse(storage.getItem(learningKeys[4])||'{}')})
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
  const legacy={...a.legacy}
  for(const field of ['lessons','scenarios','review'] as const)legacy[field]=[...new Set([...a.legacy[field],...b.legacy[field]])]
  legacy.days=[...new Set([...a.legacy.days,...b.legacy.days])].sort((x,y)=>x-y)
  legacy.review=legacy.review.filter(id=>!legacy.lessons.includes(id))
  legacy.track=a.legacy.track===-1?b.legacy.track:a.legacy.track
  const decisions={...b.decisions,...a.decisions}
  return decodeLearning({...a,legacy,decisions, lessons: [...new Set([...a.lessons, ...b.lessons])], guides: [...new Set([...a.guides, ...b.guides])]})
}
export function writeLearning(storage: Pick<Storage, 'getItem'|'setItem'|'removeItem'>, snapshot: LearningSnapshot) {
  const v = decodeLearning(snapshot), old = learningKeys.map(k=>storage.getItem(k))
  try { [v.lessons,v.answers,v.guides,v.legacy,v.decisions].forEach((data,i)=>storage.setItem(learningKeys[i], JSON.stringify(data))) }
  catch {
    let restored = true
    old.forEach((data,i)=>{try {if(data===null)storage.removeItem(learningKeys[i]);else storage.setItem(learningKeys[i],data)} catch {restored=false}})
    throw Error(restored ? 'Device storage failed. Previous progress restored.' : 'Device storage failed. Keep your export; some progress could not be restored.')
  }
}
