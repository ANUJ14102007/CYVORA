// Keep small scene metadata synchronous for V3. Store preview images separately.
function database(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('nexus-previews',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('images')
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
    request.onblocked=()=>reject(new Error('Preview storage busy'))
  })
}
export async function loadPreview(id:string){
  const db=await database()
  try{
    return await new Promise<string|undefined>((resolve,reject)=>{
      const req=db.transaction('images').objectStore('images').get(id)
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }finally{db.close()}
}
export async function updatePreviews(images:Map<string,string>,removed:string[]){
  const db=await database()
  try{
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction('images','readwrite')
      tx.oncomplete=()=>resolve()
      tx.onabort=()=>reject(tx.error)
      const store=tx.objectStore('images')
      images.forEach((data,id)=>store.put(data,id))
      removed.forEach(id=>store.delete(id))
    })
  }finally{db.close()}
}
