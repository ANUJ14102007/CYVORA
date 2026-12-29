export const brand={
  name:'CYVORA',
  tagline:'See the Unseen. Secure the Future.',
  creator:'ANUJ GOYAL',
  credit:'Powered by ANUJ GOYAL',
  description:'AI-Powered Cybersecurity & Real-Time Intelligence'
} as const

export const products={
  Intelligence: ["AI Hub","Every intelligence. One workspace."],
  Sentinel: ["AI Cybersecurity Assistant","Understand risks. Respond with confidence."],
  Nexus: ["General AI Assistant","Your everyday intelligence companion."],
  Forge: ["AI Coding Assistant","From ideas to working code."],
  Vision: ["AI Image Analysis","Discover the details."],
  Canvas: ["AI Image Generation","Give imagination a visual form."],
  Echo: ["AI Voice Assistant","Intelligence that listens."],
  Insight: ["AI Research Assistant","Explore deeper. Think clearer."],
  Scholar: ["AI Learning Assistant","Learn without boundaries."],
  Docs: ["Document Intelligence","Turn documents into understanding."],
  Prism: ["AI Data Analytics","Discover the story inside your data."],
  Flow: ["Intelligent Automation","Make repetitive work simpler."],
  Sketch: ["Interactive Diagram Generator","Visualize complex ideas."],
  Lingua: ["AI Translation","Connect across languages."],
  Orbit: ["AI Model Comparison","Compare intelligence. Choose confidently."],
  Scribe: ["AI Writing Assistant","Shape every thought into words."],
  Present: ["AI Presentation Assistant","Transform ideas into presentations."],
  Command: ["Live Security Operations Center","Your security. One command center."],
  Atlas: ["Interactive Cyber Globe","Explore global security intelligence."],
  Pulse: ["Real-Time Monitoring","Stay connected to every update."],
  Shield: ["Digital Protection Center","Strengthen your digital defenses."],
  Intel: ["Security Intelligence Library","Stay informed. Stay prepared."],
  Trace: ["Digital Forensics Workspace","Follow evidence. Understand events."],
  Verify: ["File Integrity Laboratory","Verify what matters."],
  Guard: ["Phishing and Scam Assessment","Recognize deception before responding."],
  Vault: ["Privacy and Identity Protection","Take control of your digital identity."],
  Academy: ["Ethical Hacking and Cybersecurity Education","Learn responsibly. Defend intelligently."],
  Arena: ["Interactive Cybersecurity Challenges","Practice decisions. Build confidence."],
  Cortex: ["Cortex · Service insights","Compare API trends and evaluate AI claims."],
  Reports:['Reports and insights','Review service health and learning progress.'],
  Awareness:['Awareness center','Recognize changes in technology and trust.'],
  Labs: ["Interactive Technology Laboratory","Experiment with tomorrow."],
  Studio: ["Creative 3D Workspace","Bring imagination into motion."],
} as const
export type Product=keyof typeof products
export const securityProducts={
  operations:'Command', intel:'Intel', phishing:'Guard', verify:'Verify', sentinel:'Sentinel',
  shield:'Shield', vault:'Vault', forensics:'Trace', globe:'Atlas', academy:'Academy',
  arena:'Arena', cortex:'Cortex', labs:'Labs',reports:'Reports',awareness:'Awareness'
} as const satisfies Record<string,Product>
export type SecurityKey=keyof typeof securityProducts
export const destinations:Partial<Record<string,Product>>={
  'ai-hub':'Intelligence','ai-studio':'Intelligence',performance:'Pulse',studio:'Studio',laboratory:'Labs',
  ...Object.fromEntries(Object.entries(securityProducts).map(([key,id])=>['security/'+key,id]))
}
export function reportBrand(product:Product){
  return {platform:brand.name,product:brand.name+' '+product,creator:brand.credit,tagline:products[product][1]}
}
