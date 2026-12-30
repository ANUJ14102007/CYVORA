export function MotionTrace({path}:{path?:string}){
 if(!path)return null
 return <path className="nx-trace" d={path} stroke="currentColor" pathLength="100"
  fill="none" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="9 91"/>
}
