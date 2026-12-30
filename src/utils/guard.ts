export const areas=['Account security','Password hygiene','Privacy','Browser awareness','Data protection','Phishing awareness','Application health']
export const checks=[
 [0,'Use MFA or passkeys','Enable a passkey where supported or set up multifactor authentication.'],
 [0,'Keep recovery options current','Check recovery channels and keep recovery codes offline. Never share them.'],
 [1,'Use unique credentials','Use a password manager and replace reused passwords.'],
 [1,'Protect the password manager','Choose a long unique master passphrase and review recovery options.'],
 [2,'Review social visibility','Limit public profile information and review who can see past posts.'],
 [2,'Minimize tracking','Review site permissions, third-party cookies and tracking controls.'],
 [3,'Install browser and device updates','Check for updates through official settings. Enable automatic updates.'],
 [3,'Use trusted download sources','Verify the publisher and decline unexpected downloads.'],
 [4,'Keep a separate backup','Keep a protected backup away from the primary device.'],
 [4,'Test account and file recovery','Practise restoring a non-sensitive test file and review recovery steps.'],
 [5,'Verify unusual requests independently','Use a known contact channel before responding to urgent requests.'],
 [5,'Check sender and destination','Inspect full addresses. Report impersonation through the official service.']
] as const
export type Answer='Yes'|'No'|'Unknown'
export function score(answers:Answer[],area?:number){
 const ids=checks.flatMap(([a],i)=>area===undefined||area===a?[i]:[])
 const yes=ids.filter(i=>answers[i]==='Yes').length,no=ids.filter(i=>answers[i]==='No').length
 return {yes,no,total:ids.length,known:yes+no,percent:ids.length?Math.round(100*yes/ids.length):null}
}
export function generate(size:number,enabled:boolean[]){
 const sets=['abcdefghijkmnopqrstuvwxyz','ABCDEFGHJKLMNPQRSTUVWXYZ','23456789','!@#$%&*+-_=~?'].filter((_,i)=>enabled[i])
 if(!Number.isInteger(size)||size<12||size>64||!sets.length)throw Error('Select a character group and 12–64 characters')
 function index(n:number){
   const a=new Uint32Array(1),bound=4294967296-4294967296%n
   do{crypto.getRandomValues(a)}while(a[0]>=bound)
   return a[0]%n
 }
 const pick=(s:string)=>s[index(s.length)]
 const result=sets.map(pick),pool=sets.join('')
 while(result.length<size)result.push(pick(pool))
 for(let i=size-1;i>0;i--){const j=index(i+1);[result[i],result[j]]=[result[j],result[i]]}
 return result.join('')
}
export function strength(text:string){
 const length=Array.from(text).length
 const classes=[/[a-z]/,/[A-Z]/,/\d/,/[^a-z0-9]/i].filter(r=>r.test(text)).length
 const repeated=/(.{1,8})\1{2,}/u.test(text),common=/1234|qwerty|password|letmein|abcdef|admin|welcome/i.test(text)
 return {length,classes,repeated,common,label:!text?'No example':length<12||repeated||common?'Predictable or short':length>=16&&classes>=3?'Long and varied':'Consider a longer passphrase'}
}
export function passive(text:string){
 const clues=new Set<string>(),domains=new Set<string>()
 const sender=text.match(/^from:\s*([^<\n]*)<?[^@\s<>]+@([^\s<>]+)/im)
 if(sender){
   const label=sender[1].match(/[\w.-]+\.[a-z]{2,}/i)?.[0]
   if(label&&label.toLowerCase()!==sender[2].toLowerCase())clues.add('Display name and sender domain differ')
   if(/reply-to:/i.test(text)&&text.match(/^reply-to:.*@([^\s>]+)/im)?.[1]?.toLowerCase()!==sender[2].toLowerCase())clues.add('Different reply address')
 }
 if(/\b(?:gift cards?|wire transfer|invoice|refund|payment|upi)\b/i.test(text))clues.add('Financial request · Confirm through a known channel')
 if(/\.(?:exe|scr|js|zip|lnk|docm|iso|msi)\b/i.test(text))clues.add('Potentially risky attachment or download')
 if(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(text))clues.add('Hidden formatting characters')
 if(/passcode|password|otp|verification code|login details/i.test(text))clues.add('Credential or verification request')
 const links=text.match(/(?:https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/[^\s]*)?/gi)??[]
 for(const raw of links.slice(0,15)){
   try{
     const u=new URL(/^https?:/i.test(raw)?raw:'https://'+raw)
     domains.add(u.hostname)
     if(u.username||u.password)clues.add('Embedded user information can hide the destination')
     if(/xn--/i.test(u.hostname))clues.add('Internationalized name · Check for similar-looking letters')
     if(u.protocol==='http:')clues.add('Unencrypted HTTP link')
     if(/(?:paypa1|micros0ft|g00gle|[a-z]-{2,}[a-z])/.test(u.hostname))clues.add('Unusual domain spelling')
     if(u.hostname.split('.').length>4||/^\d+\.\d+\./.test(u.hostname))clues.add('Nested host or numeric destination')
   }catch{clues.add('Unrecognized link syntax')}
 }
 return {domains:[...domains] as string[],clues:[...clues],sender:sender?.[2]?.slice(0,100)}
}
export const challenges=[
 ['Unexpected prize message','Verify independently','Respond immediately','Unexpected rewards can create pressure.'],
 ['A link label differs from the address','Use a trusted bookmark','Trust the label','Labels may conceal the destination.'],
 ['A service offers a passkey','Review and enable it','Reuse a password','A passkey is bound to the service.'],
 ['A public profile shows your address','Limit its audience','Leave it visible','Reduce personal information exposure.'],
 ['A fictional device shows an unfamiliar sign-in','Review sessions in official settings','Trust the alert link','Use an independent route to investigate.'],
 ['A puzzle site requests your microphone','Decline unrelated access','Allow every request','Grant the minimum permissions needed.'],
 ['An unexpected installer arrives','Check the official publisher','Run to inspect it','A filename alone cannot establish safety.'],
 ['A helper requests recovery codes','Keep codes private','Send one code','Recovery codes grant access.'],
 ['A caller demands urgent payment','Call a known number','Act under pressure','Confirm identity independently.']
] as const
export function streak(days:string[]){
 let n=0
 const seen=new Set(days),d=new Date()
 if(!seen.has(d.toISOString().slice(0,10)))d.setUTCDate(d.getUTCDate()-1)
 while(seen.has(d.toISOString().slice(0,10))){n++;d.setUTCDate(d.getUTCDate()-1)}
 return n
}
