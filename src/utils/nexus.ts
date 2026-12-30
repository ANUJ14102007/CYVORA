export function excerpts(text:string,query:string){
 const words=Array.from(new Set(query.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu))).slice(0,12)
 return text.split(/\r?\n/).flatMap((line,i)=>line.trim().match(/.{1,350}/gu)?.map((part,n)=>{
   const lower=part.toLowerCase()
   return {part,ref:'L'+(i+1)+'.'+(n+1),score:words.filter(w=>lower.includes(w)).length}
 })??[]).filter(x=>!words.length||x.score).sort((a,b)=>b.score-a.score).slice(0,5)
}
export type Turn={question:string,answer:string,source:string,pinned?:boolean}
export function compose(history:Turn[],model:string,context:boolean,style:string,language:string,text:string){
  const prompt=text.trim()
  const instructions=[style&&'Depth: '+style,language&&'Reply in '+language].filter(Boolean).join('. ')
  const head=instructions?instructions+'\n':''
  let excerpt=''
  if(context)for(const turn of history.slice(-3).reverse()){
    if(turn.source!=='Ollama · '+model)break
    const part='Q: '+turn.question.slice(0,55)+'\nA: '+turn.answer.slice(0,90)+'\n'
    if((head+part+excerpt+prompt).length>590)break
    excerpt=part+excerpt
  }
  return {input:head+excerpt+(excerpt?'Follow-up:':'')+prompt,used:!!excerpt}
}
export function retain(history:Turn[],turn:Turn){
  const next=[...history,turn]
  if(next.length>8)next.splice(next.findIndex(x=>!x.pinned),1)
  return next
}
