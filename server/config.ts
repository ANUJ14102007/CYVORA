function integer(key:string,fallback:number,min:number,max:number) {
  const n=Number(process.env[key]??fallback)
  if(!Number.isInteger(n)||n<min||n>max)throw Error('Invalid '+key)
  return n
}
export function config(){
  return {
    port:integer('NEXUS_PORT',8787,1024,65535),
    timeout:integer('NEXUS_TIMEOUT_MS',30000,100,120000),
    limit:integer('NEXUS_REQUESTS_PER_MINUTE',90,1,10000)
  }
}
