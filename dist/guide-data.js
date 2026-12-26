// Each answer links to a public reference and a relevant CYVORA tool.
// English, Hindi and Hinglish versions are authored locally.
export const routes = {
  directory: 'Security hub', atlas: 'Atlas', academy: 'Academy', studio: 'Studio',
  command: 'Command', trace: 'Trace', guard: 'Guard', verify: 'Verify',
  shield: 'Shield', vault: 'Vault', intel: 'Intel', arena: 'Arena',
  awareness: 'Awareness', reports: 'Reports', cortex: 'Cortex', ai: 'AI Hub', sentinel: 'Sentinel'
}

const sources = {
  phishing: ['FTC · Phishing', 'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams'],
  hacked: ['FTC · Account recovery', 'https://consumer.ftc.gov/articles/how-recover-your-hacked-email-or-social-media-account'],
  safety: ['CISA · Secure Our World', 'https://www.cisa.gov/secure-our-world'],
  mfa: ['CISA · MFA', 'https://www.cisa.gov/secure-our-world/turn-mfa'],
  passwords: ['CISA · Passwords', 'https://www.cisa.gov/secure-our-world/use-strong-passwords'],
  logs: ['OWASP · Logging', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
  ransomware: ['CISA · StopRansomware', 'https://www.cisa.gov/stopransomware/ransomware-guide'],
  intel: ['CISA · Known exploited vulnerabilities', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'],
  file: ['OWASP · File handling', 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html'],
  privacy: ['FTC · Online privacy', 'https://consumer.ftc.gov/articles/how-protect-your-privacy-online'],
  web: ['OWASP · Top 10', 'https://owasp.org/www-project-top-ten/'],
  incident: ['NIST · Incident response', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final'],
  business: ['NIST · CSF 2.0', 'https://www.nist.gov/cyberframework'],
  wifi: ['FTC · Home Wi-Fi', 'https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network']
}
export const topics = [
  ['Suspicious message', 'phishing|scam|link|url|scams|suspicious email|clicked a link|suspicious|fake|suspicious link|email scam|fraud|spam|message|smishing|qr code|dhokha|फ़िशिंग|फिशिंग|संदिग्ध|मैसेज|धोखा|लिंक', 'verify', 'phishing',
   'A delivery text asks for a small payment today. Treat the deadline as a reason to slow down. Open the courier’s app directly and check your order. Report the message as phishing and delete it. If you entered card details, contact your bank using its official number.',
   'डिलीवरी के नाम पर तुरंत पैसे माँगने वाला संदेश आए तो रुकें। लिंक खोलने की जगह कुरियर के ऐप में अपना ऑर्डर देखें। संदेश को फ़िशिंग के तौर पर रिपोर्ट करके हटा दें। कार्ड की जानकारी दे दी है तो बैंक के आधिकारिक नंबर पर संपर्क करें।',
   'Delivery ke naam par urgent payment ka message aaye toh ruko. Link kholne ki jagah courier ki official app mein order check karo. Message ko phishing report karke delete karo. Card details daal di hain toh bank ke official number par call karo.'],
  ['Account recovery', 'hacked|account recovery|compromised|account hack|account stolen|lost account|password stolen|account hijacked|password compromised|account compromised|suspicious login|stolen password|leaked password|password leak|entered my password|hack ho|हैक|खाता चोरी|अकाउंट चोरी', 'shield', 'hacked',
   'If you lost access, use the provider’s official recovery page on a trusted device. Secure your email first. Change reused passwords, sign out other sessions and check recovery contacts and forwarding rules. Add a passkey or MFA. Warn contacts if unexpected messages went out.',
   'अगर खाता नहीं खुल रहा तो भरोसेमंद डिवाइस से सेवा का आधिकारिक रिकवरी पेज खोलें। पहले ईमेल सुरक्षित करें। दोबारा इस्तेमाल हुए पासवर्ड बदलें। बाकी सेशन बंद करें और रिकवरी पता व फ़ॉरवर्डिंग नियम जाँचें। पासकी या MFA लगाएँ। अनजान संदेश गए हों तो परिचितों को बताएँ।',
   'Access chala gaya toh trusted device se official recovery page kholo. Pehle email secure karo. Reused passwords badlo, baaki sessions sign out karo aur recovery contacts aur forwarding rules check karo. Passkey ya MFA lagao. Tumhare account se unusual messages gaye hain toh contacts ko batao.'],
  ['Backup plan', 'backup|back up|restore|3-2-1|backups|बैकअप|कॉपी', 'vault', 'ransomware',
   'Use the 3-2-1 rule as a starting point. Keep three copies of important work across two types of storage with one copy off-site. Keep one copy offline or protected against changes. Restore a test file each month and open it to verify the backup works.',
   'ज़रूरी फ़ाइलों की तीन प्रतियाँ दो तरह के स्टोरेज पर रखें। एक प्रति दूसरी जगह रखें। एक प्रति ऑफ़लाइन या बदलाव से सुरक्षित रखें। हर महीने एक फ़ाइल बहाल करके खोलें और देखें कि बैकअप काम करता है।',
   'Important files ki teen copies do tarah ke storage par rakho. Ek copy dusri jagah rakho. Ek copy offline ya changes se protected rakho. Har mahine ek file restore karke kholo aur check karo ki backup kaam karta hai.'],
  ['Security advisory', 'cve|cvss|advisory|kev|vulnerability|patch|update|advisories|vulnerabilities|अपडेट|पैच|कमज़ोरी', 'intel', 'intel',
   'A CVE identifies a reported vulnerability. CVSS describes technical severity. CISA’s KEV catalog records evidence of exploitation. Check the vendor’s affected versions against what you run. Prioritize exposed, affected products, test an official update with a rollback plan, then verify the installed version.',
   'CVE किसी दर्ज सुरक्षा कमी की पहचान है। CVSS उसकी तकनीकी गंभीरता बताता है। CISA की KEV सूची में दुरुपयोग के प्रमाण वाली कमियाँ आती हैं। अपना संस्करण विक्रेता की सूची से मिलाएँ। इंटरनेट से जुड़ी प्रभावित सेवाओं को प्राथमिकता दें। वापसी की योजना के साथ आधिकारिक अपडेट जाँचें और नया संस्करण सत्यापित करें।',
   'CVE ek reported security issue ki ID hai. CVSS technical severity batata hai. KEV list mein misuse ka evidence hota hai. Apna version vendor ki affected list se match karo. Exposed aur affected services pehle update karo. Rollback plan banao, official patch test karo aur installed version verify karo.'],
  ['Two-step sign-in', 'mfa|two factor|two-factor|2fa|secure account|secure my account|protect my account|account security|account|अकाउंट|खाता|authentication|passkey|passkeys|otp|verification code|factor|ऑटीपी|ओटीपी|पासकी|प्रमाणीकरण', 'shield', 'mfa',
   'Multi-factor authentication asks for more than one kind of proof. In account security settings, add a passkey or security key where supported. Otherwise consider an authenticator app. Save recovery codes somewhere private and offline. Deny unexpected login approvals and check recent sessions.',
   'MFA में एक से ज़्यादा तरह के प्रमाण चाहिए। सुरक्षा सेटिंग में उपलब्ध हो तो पासकी या सिक्योरिटी की लगाएँ। दूसरा विकल्प ऑथेंटिकेटर ऐप है। रिकवरी कोड सुरक्षित जगह ऑफ़लाइन रखें। अनचाही लॉगिन रिक्वेस्ट अस्वीकार करें और हाल के सेशन देखें।',
   'MFA login ke liye ek se zyada types ke proof maangta hai. Security settings mein passkey ya security key available ho toh add karo. Doosra option authenticator app hai. Recovery codes private aur offline rakho. Unexpected login requests reject karo aur recent sessions check karo.'],
  ['Safer passwords', 'password|passwords|passphrase|credential|पासवर्ड|पासवर्ड्स', 'vault', 'passwords',
   'Start with your email account. Use a trusted password manager to generate a unique password of at least 16 characters for each service. Protect the manager with a long, unique passphrase and MFA. Keep its recovery instructions in a secure place. Never type real passwords into a chat.',
   'ईमेल खाते से शुरू करें। भरोसेमंद पासवर्ड मैनेजर से हर सेवा के लिए कम से कम 16 अक्षरों का अलग पासवर्ड बनाएँ। मैनेजर पर लंबा अलग पासफ़्रेज़ और MFA लगाएँ। रिकवरी निर्देश सुरक्षित रखें। असली पासवर्ड चैट में कभी न लिखें।',
   'Email account se shuru karo. Trusted password manager se har service ke liye kam se kam 16 characters ka alag password banao. Manager par lambi unique passphrase aur MFA lagao. Recovery instructions safe rakho. Chat mein kabhi asli password mat likho.'],
  ['File safety', 'attachment|download|file|pdf|exe|hash|checksum|malware|virus|फाइल|फ़ाइल|डाउनलोड|वायरस', 'guard', 'file',
   'An unexpected invoice ends in .pdf.exe. Leave it closed and confirm with the sender through a separate trusted channel. Show full extensions and scan the file with updated security software. A matching hash only supports integrity against a trusted reference. It cannot prove safety.',
   'अगर अनचाही रसीद का नाम .pdf.exe पर खत्म हो तो फ़ाइल न खोलें। किसी दूसरे भरोसेमंद माध्यम से भेजने वाले से पुष्टि करें। पूरा एक्सटेंशन देखें और अपडेट किए हुए सुरक्षा सॉफ़्टवेयर से स्कैन करें। हैश मिलने से फ़ाइल का सुरक्षित होना साबित नहीं होता।',
   'Agar unexpected bill ka naam .pdf.exe par khatam ho toh file mat kholo. Sender se alag trusted channel par confirm karo. Full extension dekho aur updated security software se scan karo. Trusted source se hash match hona safety ki guarantee nahi hai.'],
  ['Ransomware response', 'ransomware|ransom|encrypted files|फिरौती|रैनसमवेयर', 'trace', 'ransomware',
   'If files suddenly become unreadable and a ransom note appears, disconnect the affected device from Wi-Fi and Ethernet. Keep backup drives disconnected. Contact IT or a trusted security professional from a separate device. Preserve the note and timeline. Restore clean backups only after containment and cleanup.',
   'फ़ाइलें अचानक बंद हों और फिरौती माँगी जाए तो डिवाइस को वाई-फ़ाई और ईथरनेट से अलग करें। बैकअप ड्राइव न जोड़ें। दूसरे डिवाइस से आईटी टीम या भरोसेमंद विशेषज्ञ से मदद लें। संदेश और समय का रिकॉर्ड बचाएँ। समस्या रोकने और सफ़ाई के बाद ही सुरक्षित बैकअप बहाल करें।',
   'Files achanak unreadable ho jaayen aur ransom note aaye toh affected device ko Wi-Fi aur Ethernet se disconnect karo. Backup drives alag rakho. Doosre device se IT team ko contact karo. Note aur timeline save karo. Containment aur cleanup ke baad hi clean backup restore karo.'],
  ['Unusual activity', 'alert|logs|anomaly|failed login|log|anomalies|telemetry|latency|errors|अलर्ट|लॉग|गलती', 'trace', 'logs',
   'A spike in errors is a clue. Compare it with a normal period of similar traffic, then check deployment times and service health. Record timestamps, outcomes and anonymous request IDs. Keep tokens and personal data out of logs. Verify the pattern with another source before declaring an incident.',
   'अचानक बढ़ी त्रुटियाँ एक संकेत हैं। समान ट्रैफ़िक वाले सामान्य समय से तुलना करें। रिलीज़ का समय और सेवा की स्थिति जाँचें। समय, नतीजा और गुमनाम अनुरोध आईडी लिखें। लॉग में टोकन और निजी जानकारी न रखें। घटना घोषित करने से पहले दूसरे स्रोत से पुष्टि करें।',
   'Errors ka spike ek clue hai. Similar traffic wale normal period se compare karo, phir deployment time aur service health check karo. Time, result aur anonymous request ID note karo. Logs mein tokens ya personal data mat rakho. Incident declare karne se pehle doosre source se confirm karo.'],
  ['Incident checklist', 'incident|breach|response|remediation|घटना|डेटा लीक', 'reports', 'incident',
   'Record what you observed, when it started and which services are affected. Alert the responsible team through a trusted channel. Follow the response plan to contain the issue and preserve evidence. Verify recovery, monitor for recurrence and assign follow-up tasks with owners and deadlines.',
   'क्या देखा, कब शुरू हुआ और किन सेवाओं पर असर पड़ा, यह दर्ज करें। भरोसेमंद माध्यम से टीम को बताएँ। तय प्रक्रिया से समस्या रोकें और सबूत बचाएँ। बहाली की पुष्टि करें। दोबारा होने के संकेत देखें और अगली कार्रवाई के लिए ज़िम्मेदारी व समय तय करें।',
   'Kya dekha, kab shuru hua aur kaun si services affected hain, note karo. Trusted channel se team ko batao. Response plan follow karke issue contain karo aur evidence bachao. Recovery verify karo. Repeat signs monitor karo aur follow-up ka owner aur deadline fix karo.'],
  ['Personal privacy', 'privacy|permissions|permission|cookie|tracking|camera|microphone|data sharing|प्राइवेसी|गोपनीयता|निजता', 'awareness', 'privacy',
   'Review one app at a time. Ask whether it needs location, microphone or contacts for the feature you use. Revoke unused permissions, choose “while using” where possible, and check what your public profile reveals. Review connected apps and remove old access.',
   'हर ऐप के लिए सोचें कि जिस सुविधा का आप उपयोग करते हैं उसे लोकेशन, माइक्रोफ़ोन या संपर्क की ज़रूरत है या नहीं। बेकार अनुमतियाँ हटाएँ। जहाँ संभव हो केवल इस्तेमाल के दौरान अनुमति दें। सार्वजनिक प्रोफ़ाइल देखें और पुराने जुड़े ऐप हटाएँ।',
   'Ek baar mein ek app check karo. Kya feature ko location, mic ya contacts chahiye? Unused permissions hatao aur possible ho toh “while using” select karo. Apni public profile check karo aur purane connected apps ka access hatao.'],
  ['Home network', 'wifi|wi-fi|router|wireless|home network|वाईफाई|वाई-फाई|राउटर', 'academy', 'wifi',
   'On your own router, update the firmware and replace the default administrator password. Use WPA3 Personal or WPA2 Personal if WPA3 is unavailable. Give guests their own network and keep the admin login separate from your Wi-Fi password. Disable remote administration when unused.',
   'अपने राउटर का फ़र्मवेयर अपडेट करें और डिफ़ॉल्ट एडमिन पासवर्ड बदलें। WPA3 Personal लगाएँ या उपलब्ध न हो तो WPA2 Personal। मेहमानों के लिए अलग नेटवर्क बनाएँ। वाई-फ़ाई और एडमिन के पासवर्ड अलग रखें। ज़रूरत न हो तो रिमोट एडमिन बंद करें।',
   'Apne router ka firmware update karo aur default admin password badlo. WPA3 Personal use karo ya available na ho toh WPA2 Personal. Guests ke liye alag network banao. Wi-Fi aur admin passwords alag rakho. Remote admin use nahi karte toh off karo.'],
  ['Secure web apps', 'website|owasp|secure coding|web app|app security|xss|sql injection|access control|वेबसाइट|वेब ऐप', 'academy', 'web',
   'Start with who can read or change each record. Check permissions on the server for every request, even if a button is hidden. Use parameterized queries for database access and context-aware output encoding. Add tests that confirm a user cannot see another user’s private data.',
   'पहले तय करें कि कौन किस रिकॉर्ड को देख या बदल सकता है। बटन छिपा हो तब भी सर्वर पर हर अनुरोध की अनुमति जाँचें। डेटाबेस में पैरामीटर वाली क्वेरी और सही संदर्भ में आउटपुट एन्कोडिंग इस्तेमाल करें। टेस्ट से जाँचें कि किसी को दूसरे का निजी डेटा न दिखे।',
   'Pehle decide karo kaun kaunsa record dekh ya badal sakta hai. Button hidden ho tab bhi har request ki permission server par check karo. Parameterized queries aur context ke hisaab se output encoding use karo. Test karo ki ek user ko doosre ka private data na dikhe.'],
  ['Study plan', 'beginner|study|learning|learn|roadmap|cybersecurity|cyber security|where to start|start|career|सीखना|सीखें|शुरू|साइबर', 'academy', 'safety',
   'Try a four-day plan. First, take stock of your accounts and protect your email. Next, learn how a browser reaches a website. On day three, compare a phishing example with a legitimate message. On day four, practice recovery using a harmless test file. Finish with a short Arena quiz.',
   'चार दिन की योजना आज़माएँ। पहले दिन अपने खातों की सूची बनाएँ और ईमेल सुरक्षित करें। फिर समझें कि ब्राउज़र वेबसाइट तक कैसे पहुँचता है। तीसरे दिन फ़िशिंग और असली संदेश की तुलना करें। चौथे दिन एक नमूना फ़ाइल बहाल करके देखें। अंत में Arena की क्विज़ करें।',
   'Chaar din ka plan try karo. Pehle din accounts ki list banao aur email secure karo. Agle din samjho browser website tak kaise pahunchta hai. Teesre din phishing aur genuine message compare karo. Chauthe din sample file restore karke dekho. Phir Arena quiz try karo.'],
  ['Risk management', 'risk|nist|csf|governance|जोखिम', 'cortex', 'business',
   'Use NIST CSF 2.0 to organize a review. Agree on who owns each risk. List critical assets, set protections, define signs of trouble, decide who responds and plan recovery. For example, a school can assign responsibility for student records and test a restore before exam season.',
   'NIST CSF 2.0 के अनुसार समीक्षा में तय करें कि किस जोखिम की ज़िम्मेदारी किसकी है। ज़रूरी संसाधन, सुरक्षा और चेतावनी संकेत लिखें। तय करें कि घटना पर कौन कार्रवाई करेगा और बहाली कैसे होगी। उदाहरण के लिए स्कूल परीक्षा से पहले रिकॉर्ड की बहाली जाँच सकता है।',
   'NIST CSF 2.0 ke saath risk ka owner decide karo. Important assets, protection aur warning signs note karo. Kaun respond karega aur recovery kaise hogi, plan banao. Jaise school exam season se pehle records restore karne ka test kar sakta hai.']
].map(([name, words, route, ref, ...answers]) => ({
  name, terms: [name.toLowerCase(), ...words.split('|')], route, ref: sources[ref], answers
}))

function normalize(s) {
  return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}-]+/gu,' ').replace(/\s+/g,' ').trim()
}
export function matchTopic(query, previous) {
  const q=normalize(query)
  if (/^(again|more|repeat|explain|explain more|steps|next steps|फिर से|dobara|aur batao)$/.test(q)) return previous
  if(!q.includes('एथिकल')&&/(?:\bhacked\b|account hack|हैक|account stolen|खाता चोरी)/.test(q))return topics[1]
  let best=null, score=0
  for(const item of topics){
    for(const word of item.terms){
      if((' '+q.replace(/cve-\d+(?:-\d+)?/g,'cve')+' ').includes(' '+word+' ') && word.length>score){
        score=word.length;best=item
      }
    }
  }
  return best
}
export function routeFor(query) {
  const q=normalize(query).replace(/^(?:please )?(?:open|go to|show|visit|launch|take me to|खोलो) (?:the )?/,'').replace(/ (?:kholo|dikhao|खोलो|दिखाओ)$/,'')
  const alias = new Map([['3d studio','studio'],['dashboard','command'],['ai hub','ai'],['live monitor','command'],['latest advisories','intel'],['advisories','intel'],['security hub','directory'],['cybersecurity hub','directory'],['learning','academy'],['एटलस','atlas'],['अकादमी','academy'],['एआई हब','ai']])
  return alias.get(q) || (Object.hasOwn(routes,q)?q:null)
}

Object.assign(routes,{path:'Skill map',blueprint:'App blueprint',cases:'Decision room',library:'Field guide'})
const reference={
 ethics:['OWASP · Disclosure','https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html'],
 response:['NIST · Incident response','https://csrc.nist.gov/pubs/sp/800/61/r3/final'],
 privacy:['NIST · Privacy Framework','https://www.nist.gov/privacy-framework'],
 access:['OWASP · Authorisation','https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'],
 logs:['OWASP · Logging','https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
 session:['OWASP · Session management','https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
 cloud:['AWS · Shared responsibility','https://aws.amazon.com/compliance/shared-responsibility-model/'],
 ai:['NIST · AI risk','https://www.nist.gov/itl/ai-risk-management-framework'],
 patch:['GitHub · Advisory Database','https://github.com/advisories'],
 continuity:['NIST · Continuity planning','https://csrc.nist.gov/pubs/sp/800/34/r1/final']
}
export const extended=[
 ['Ethical hacking','ethical hacker|ethical hacking|permission|एथिकल हैकिंग','ethics','library',
 'Start with written permission from the system owner. Agree on the exact environment, activities, time window and emergency contact. Practise in isolated lessons when permission is missing.',
 'पहले मालिक की लिखित अनुमति लें। सिस्टम, काम, समय और आपात संपर्क तय करें। अनुमति के बिना अभ्यास को सिमुलेशन तक रखें।',
 'Pehle owner ki written permission lo. System, kaam, time aur emergency contact clear karo. Permission na ho toh simulation mein hi practice karo.'],
 ['Scope boundaries','scope|bug bounty|rules of engagement|दायरा','ethics','library',
 'An invitation covering a training app does not include its payment provider. Treat every third-party service as outside the agreement unless the responsible owner explicitly includes it.',
 'ट्रेनिंग ऐप की अनुमति उसके भुगतान प्रदाता पर लागू नहीं होती। हर बाहरी सेवा के लिए अलग मंज़ूरी जाँचें।',
 'Training app ki permission payment provider ko cover nahi karti. External service ke owner ki alag permission check karo.'],
 ['Responsible disclosure','coordinated disclosure|report a bug|report vulnerability|security report|रिपोर्ट करना','ethics','library',
 'If you unexpectedly see someone else’s record, stop. Use the owner’s private reporting channel. Give the time, page, expected behaviour and observed impact. Exclude personal records and wait for guidance.',
 'किसी और का रिकॉर्ड दिखे तो रुकें। निजी चैनल से समय, पेज और असर बताएं। निजी रिकॉर्ड साझा न करें।',
 'Kisi aur ka record dikhe toh ruk jao. Private channel se time, page aur impact batao. Personal records mat bhejo.'],
 ['Evidence handling','redaction|evidence|chain of custody|सबूत','response','trace',
 'Keep an authorised original in restricted storage. Record who handled it and when. Share a separate redacted summary so the original remains intact.',
 'मूल साक्ष्य सुरक्षित रखें। किसने कब देखा, दर्ज करें। संवेदनशील जानकारी हटाकर अलग सारांश साझा करें।',
 'Authorised original secure rakho. Kisne kab dekha record karo. Sensitive details hata kar alag summary share karo.'],
 ['Least privilege','least privilege|rbac|role based access|भूमिका','access','blueprint',
 'Give a reviewer read access to the assigned folder only. Set an expiry and review inherited group permissions. A broad parent role can undo a narrow direct grant.',
 'समीक्षक को सिर्फ़ तय फ़ोल्डर पढ़ने दें। अवधि और समूह से मिली अनुमतियाँ जाँचें।',
 'Reviewer ko sirf assigned folder ka read access do. Expiry aur inherited group permissions check karo.'],
 ['Session expiry','session timeout|sign out|cookies|सत्र','session','cases',
 'On a shared computer, sign out and close the browser. For a sensitive application, end the session on the server and set an idle limit. Closing a tab alone may leave the account signed in.',
 'साझा कंप्यूटर पर साइन आउट करें। सर्वर पर सत्र समाप्त करें और निष्क्रियता की सीमा रखें। केवल टैब बंद करना काफ़ी नहीं।',
 'Shared computer par sign out karo. Server session end karo aur idle limit rakho. Sirf tab band karna kaafi nahi.'],
 ['Data retention','retention|data minimization|डेटा हटाना','privacy','blueprint',
 'Give each stored field a purpose, an owner and a deletion date. For example, a résumé tool can remove the raw upload after generating a summary. Check backups and logs too.',
 'हर डेटा फ़ील्ड का उद्देश्य और हटाने की तारीख तय करें। सारांश बनने पर मूल फ़ाइल हटाएँ। लॉग और बैकअप भी जाँचें।',
 'Har field ka purpose aur deletion date set karo. Summary ke baad raw file hatao. Logs aur backups bhi check karo.'],
 ['Safe logging','audit trail|security logs|log hygiene|लॉग','logs','trace',
 'Record the event category, time, outcome and a random request identifier. Keep passwords, tokens and full messages out. Give access only to people who need the records.',
 'समय, घटना, परिणाम और अनुरोध आईडी दर्ज करें। पासवर्ड, टोकन और पूरे संदेश लॉग में न रखें।',
 'Time, event, result aur request ID record karo. Passwords, tokens aur full messages logs mein mat rakho.'],
 ['Cloud responsibility','shared responsibility|cloud provider|aws|क्लाउड','cloud','shield',
 'A cloud provider can secure physical hardware while the customer manages who can read a shared file. Check responsibilities for the specific service and assign a person to each control.',
 'क्लाउड प्रदाता हार्डवेयर की सुरक्षा कर सकता है। फ़ाइल किसे दिखेगी, यह ग्राहक की ज़िम्मेदारी हो सकती है। सेवा के नियम पढ़ें।',
 'Provider hardware secure karta hai. File ka access customer ki responsibility ho sakta hai. Service ki exact policy padho.'],
 ['AI oversight','human review|ai agent|ai safety|मानव समीक्षा','ai','blueprint',
 'Separate drafting from action. A study assistant can suggest a message while a person reviews recipients and content before sending it. Test the boundary with fictional records.',
 'सहायक को मसौदा बनाने दें। भेजने से पहले व्यक्ति प्राप्तकर्ता और सामग्री जाँचे। काल्पनिक डेटा से अभ्यास करें।',
 'Assistant ko draft banane do. Send karne se pehle person recipients aur content review kare. Fictional data se practice karo.'],
 ['Patch priority','patch management|patch priority|ghsa|security update|पैच','patch','intel',
 'Match a vendor advisory to your maintained package and version. Consider exposure and business impact, prepare a rollback, test the supported fix and verify the installed version afterwards.',
 'पैकेज और संस्करण का मिलान करें। असर और वापसी योजना पर विचार करके आधिकारिक अपडेट जाँचें और नया संस्करण सत्यापित करें।',
 'Package aur version match karo. Impact aur rollback plan dekho. Official fix ko test karke installed version verify karo.'],
 ['Incident triage','triage|incident response|soc analyst|घटना','response','cases',
 'Separate observations from guesses. Record what changed, which service is affected and when it started. Notify the designated owner and agree on the next update time.',
 'तथ्य और अनुमान अलग रखें। क्या बदला, किस सेवा पर असर पड़ा और कब, यह दर्ज करके ज़िम्मेदार व्यक्ति को बताएँ।',
 'Facts aur guesses alag rakho. Kya badla, kaunsi service affect hui aur kab, record karke owner ko batao.'],
 ['Recovery targets','rpo|rto|disaster recovery|रिकवरी','continuity','cases',
 'RTO is the target time to restore service. RPO is the acceptable gap in recovered data. A two-hour restoration goal and a fifteen-minute data gap require separate checks in a recovery rehearsal.',
 'RTO सेवा बहाली का लक्षित समय है। RPO बताता है कि कितने समय तक के डेटा का नुकसान सहन हो सकता है। दोनों को अलग जाँचें।',
 'RTO service wapas laane ka target time hai. RPO acceptable data loss ka time gap hai. Restore drill mein dono check karo.'],
 ['False positives','false positive|alert fatigue|anomaly|अलर्ट','response','cortex',
 'An unusual delay might come from an update or a slow connection. Compare several samples with a normal period. Record the reason for closing an alert before changing its threshold.',
 'असामान्य देरी अपडेट या धीमे कनेक्शन से हो सकती है। कई नमूने सामान्य अवधि से मिलाएँ और निर्णय का कारण दर्ज करें।',
 'Delay update ya slow connection se bhi ho sakta hai. Multiple samples normal period se compare karo aur conclusion ka reason likho.'],
 ['Account lifecycle','offboarding|unused accounts|access review|खाता बंद','access','shield',
 'When a teammate leaves, transfer ownership of shared work, revoke sessions and memberships, and review shared credentials. Confirm continuity with the new owner.',
 'सदस्य के जाने पर काम का स्वामित्व बदलें। सत्र और सदस्यता हटाकर नए मालिक की पहुँच जाँचें।',
 'Member jaaye toh ownership transfer karo, sessions aur group access revoke karo aur new owner ka access check karo.'],
 ['AI reliability','hallucination|ai accuracy|fact checking|तथ्य','ai','sentinel',
 'Pick one claim from an AI answer. Open the primary source and compare the date, scope and wording. If you cannot verify it, mark it uncertain before making a decision.',
 'एआई के दावे का मूल स्रोत देखें। तारीख और संदर्भ मिलाएँ। सत्यापन न हो तो दावे को अनिश्चित मानें।',
 'AI claim ka primary source kholo. Date aur context match karo. Verify na ho toh claim ko uncertain maano.']
].map(([name,words,ref,route,...answers])=>({name,terms:[name.toLowerCase(),...words.split('|')],route,answers,ref:reference[ref]}))
topics.push(...extended)
