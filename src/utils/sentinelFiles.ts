import {redact,validateFile,type Attachment} from './sentinel'

export async function readDocument(file:File,signal:AbortSignal,progress:(message:string)=>void):Promise<Attachment>{
 const ext=validateFile(file.name,file.size)
 const name=redact(file.name.slice(-90))
 const data=new Uint8Array(await file.arrayBuffer())
 signal.throwIfAborted()
 let text=''
 if(ext==='pdf'){
   if(new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw Error('Invalid PDF header')
   const pdf=await import('pdfjs-dist')
   const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
   signal.throwIfAborted()
   pdf.GlobalWorkerOptions.workerSrc=worker.default
   const task=pdf.getDocument({data,useWorkerFetch:false,disableFontFace:true,isOffscreenCanvasSupported:false,stopAtErrors:true,maxImageSize:4000000})
   const abort=()=>{void task.destroy()}
   signal.addEventListener('abort',abort,{once:true})
   try{
     const doc=await task.promise
     if(doc.numPages>30)throw Error('PDF exceeds 30 pages')
     for(let i=1;i<=doc.numPages;i++){
       progress('Reading page '+i+' / '+doc.numPages)
       const page=await doc.getPage(i)
       const content=await page.getTextContent()
       signal.throwIfAborted()
       text+='Page '+i+' · '+content.items.map(item=>'str' in item?item.str:'').join(' ')+'\n'
       if(text.length>262144)throw Error('PDF extracted text exceeds limit')
       page.cleanup()
     }
     if(!text.replace(/Page \d+ · /g,'').trim())throw Error('No selectable text. Use an image of the page with OCR.')
   }finally{signal.removeEventListener('abort',abort);await task.destroy()}
 }else if(['png','jpg','jpeg','webp'].includes(ext)){
   const magic=Array.from(data.slice(0,12),n=>n.toString(16).padStart(2,'0')).join('')
   const type=ext==='png'?'png':ext==='webp'?'webp':'jpeg'
   if(!(type==='png'?magic.startsWith('89504e470d0a1a0a'):type==='jpeg'?magic.startsWith('ffd8ff'):/^52494646.{8}57454250/.test(magic)))throw Error('Image signature mismatch')
   const bitmap=await createImageBitmap(new Blob([data],{type:'image/'+type}),{resizeWidth:16,resizeHeight:16})
   bitmap.close()
   signal.throwIfAborted()
   return {name,text:type+' · '+file.size+' bytes · No image interpretation. Paste a redacted description for text analysis.',image:true,warning:false}
 }else{
   text=new TextDecoder('utf-8',{fatal:true}).decode(data)
   if(text.includes('\0')||!text.trim()||text.startsWith('%PDF-'))throw Error('Expected plain UTF-8 text')
   if(ext==='json')text=JSON.stringify(JSON.parse(text),null,2)
 }
 const clean=redact(text)
 return {name,text:clean.slice(0,262144),warning:clean!==text}
}
