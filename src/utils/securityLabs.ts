export const rules = [
  [/\b(?:urgent(?:ly)?|immediately|within \d+ minutes?|right now|turant|abhi)\b/gi, 'Time pressure', 'Pause before acting. Check the deadline through an independent channel.'],
  [/\b(?:suspend(?:ed)?|block(?:ed)?|locked|final warning|deactivated)\b/gi, 'Threat of loss', 'Open the official app directly and check for a notice.'],
  [/\b(?:password|otp|one.time (?:code|password)|verification code|pin|recovery phrase)\b/gi, 'Sensitive information', 'Keep sign-in codes and recovery details private.'],
  [/\b(?:gift cards?|wire transfer|crypto|prize|winner|refund|inaam|upi)\b/gi, 'Money or reward', 'Verify the request independently before moving money.'],
  [/https?:\/\/[^\s]+|\b(?:click here|sign in|verify your account|open attachment)\b/gi, 'Link or attachment', 'Avoid following the message link. Use a trusted bookmark.'],
  [/\b(?:ceo|support team|help desk|bank manager|secret|do not tell)\b/gi, 'Authority or secrecy', 'Check the full sender address. Call a known contact to confirm.'],
] as const

export function inspectMessage(message:string){
  return rules.flatMap(([pattern,title,tip])=>Array.from(message.matchAll(pattern),m=>({start:m.index,end:m.index+m[0].length,title,tip})))
    .sort((a,b)=>a.start-b.start).filter((m,i,list)=>!i||m.start>=list[i-1].end)
}

export function classify(line:string){
  if(/fail|denied|error|blocked/i.test(line))return 'Exception'
  if(/login|logout|auth|sign.in/i.test(line))return 'Access'
  if(/update|changed|created|deleted/i.test(line))return 'Change'
  return 'Other'
}

export async function fingerprint(file:File){
  if(file.size>32*1024*1024) throw Error('Choose a file up to 32 MiB.')
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  return {name:file.name,bytes:file.size,type:file.type||'Unknown',modified:new Date(file.lastModified).toISOString(),sha256:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')}
}
