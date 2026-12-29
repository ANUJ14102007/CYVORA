export function localList(key:string):unknown[]{
  try{
    const raw=localStorage.getItem(key)
    if(raw&&raw.length<400000){
      const value:unknown=JSON.parse(raw)
      if(Array.isArray(value))return value
    }
  }catch{/* Optional local storage */}
  return []
}

export function remember(key:string,value:unknown[]){
  try{localStorage.setItem(key,JSON.stringify(value));return true}
  catch{return false}
}

export const assessments='cyvora.hub.guard'
export function guardHistory(){
  return localList(assessments).filter((x):x is {time:number;count:number}=>
    !!x&&typeof x==='object'&&'time' in x&&typeof x.time==='number'&&x.time>0&&x.time<=Date.now()&&
    'count' in x&&typeof x.count==='number'&&Number.isSafeInteger(x.count)&&x.count>=0&&x.count<=5000
  ).slice(0,5)
}
