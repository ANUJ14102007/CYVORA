// Routes and copy are static. User search terms are never interpreted as HTML.
export const routes=[
 ['library','Field guide','Learn','book','Explore security concepts, ethics, permission and private reporting.','library','ethical hacking intelligence glossary privacy reference cyber safety'],
 ['path','Skill map','Learn','network','Find your next lesson from your progress and missed decisions.','path','personalised review assessment recommendation'],
 ['cases','Decision room','Learn','branch','Work through a three-step security incident and review each choice.','path','scenario response practice simulation'],
 ['blueprint','App blueprint','Explore','layers','Switch design controls on and off in a model of a résumé assistant.','path','privacy architecture data flow model'],
 ['academy','Academy','Learn','book','Study identity, privacy, web security and incident response.','learn','quiz phishing course lessons fundamentals'],
 ['verify','Verify','Protect','shield','Inspect a URL, QR code or suspicious message before you click.','protect','links fraud phishing email'],
 ['atlas','Atlas','Explore','globe','Spin a 3D Earth and plan a handoff across time zones.','visual','map country globe clocks'],
 ['intel','Intel','Monitor','layers','Find a security advisory and check the recommended fix.','intel','cve patch vulnerability updates'],
 ['arena','Arena','Learn','rocket','Take the defender’s seat in a simulated incident.','learn','practice scenario challenge quiz game'],
 ['guard','Guard','Protect','fingerprint','Check a local file’s fingerprint, metadata and type.','protect','sha256 hash integrity duplicate'],
 ['command','Command','Monitor','pulse','Watch this page’s load times and connection status.','pulse','live dashboard monitor latency health'],
 ['studio','3D Studio','Explore','orbit','Shape a particle galaxy, adjust its light and save your scene.','visual','nexus creative objects animation dna'],
 ['sentinel','Sentinel','Assist','chat','Ask for a security checklist in English, Hindi or Hinglish.','guide','voice assistant explain scam help'],
 ['shield','Shield','Protect','lock','Review your privacy settings and account recovery plan.','protect','account checklist password'],
 ['trace','Trace','Monitor','branch','Inspect the timeline of events recorded by this tab.','pulse','logs evidence audit error'],
 ['awareness','Awareness','Learn','cap','Use step-by-step checklists for everyday digital safety.','learn','awareness scams checklist'],
 ['vault','Vault','Protect','code','Generate a password or encrypt a note on this device.','protect','password manager private encryption'],
 ['cortex','Cortex','Monitor','cpu','Compare measured response times and investigate changes.','pulse','analytics trend anomaly baseline'],
 ['ai','AI Hub','Assist','network','Explore browser AI support, text guidance and voice controls.','guide','chat speech model assistant'],
 ['reports','Reports','Monitor','terminal','Review and export a summary of this session.','pulse','print csv json pdf evidence']
].map(([id,name,group,icon,desc,module,keywords])=>({id,name,group,icon,desc,module,keywords}))
