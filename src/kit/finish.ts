export const finishes=['Aurora','Wave grid','Fluid morph','Ribbon','Rays','Perspective','Light lines','Ocean','Off']
export function applyFinish(n:number){
 const i=finishes[n]?n:0
 document.documentElement.dataset.finishKit=String(i)
 try{localStorage.setItem('cyvora.finish',String(i))}catch{/* session only */}
}
try{applyFinish(Number(localStorage.getItem('cyvora.finish')))}catch{applyFinish(0)}
