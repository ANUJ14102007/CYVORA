export const profile='https://github.com/ANUJ14102007';
export const categories=[
 {name:'Security',color:'#55ffaa',icon:'shield',subtitle:'Concepts I’m learning',skills:[
 ['File integrity','I compare SHA-256 fingerprints to see whether text has changed. Try it in the live lab.'],
 ['Access control','I’m studying how to give different users only the permissions they need.'],
 ['Phishing awareness','I practise checking requests, sender details and links before deciding what to trust.']]},
 {name:'Development',color:'#56dcff',icon:'code',subtitle:'Tools I build with',skills:[
 ['React & Vite','I use components for interfaces like project dashboards and interview screens.'],
 ['JavaScript & TypeScript','I handle user input and model the data that moves between pages and APIs.'],
 ['Node.js & REST','I connect the browser to AI services through a backend.']]},
 {name:'Foundations',color:'#ffc965',icon:'lock',subtitle:'The basics I use every day',skills:[
 ['C programming','My first-year labs cover functions, loops, arrays and breaking a problem into steps.'],
 ['HTML & CSS','I use semantic markup, responsive layouts and keyboard-friendly controls.'],
 ['Community leadership','My campus ambassador roles involve student outreach, community development, event promotion and teamwork.'],
 ['HTTP','I follow a request from a form to a server and read its response in DevTools.']]},
 {name:'Tools',color:'#5b9bff',icon:'terminal',subtitle:'My development workflow',skills:[
 ['Vercel & Render','I deployed GradLaunch AI across a web frontend and a separate backend.'],
 ['Three.js & React Flow','I use 3D views and interactive diagrams to show how career goals connect to skills.'],
 ['Git & GitHub','I keep a history of my changes and share project code and setup notes.'],
 ['Postman','I check my API responses independently of the frontend.'],
 ['Chrome DevTools','I use the network and performance panels to investigate loading and rendering issues.']]},
 {name:'Exploring',color:'#bb93ff',icon:'fingerprint',subtitle:'My next learning goals',skills:[
 ['AI security','I’m interested in how apps protect the information people put into prompts.'],
 ['3D on the web','I’m experimenting with camera motion, point clouds and how they perform on integrated graphics.'],
 ['AWS & cloud computing','I’m learning about cloud services and the permissions behind them through workshops and hands-on projects.'],
 ['Generative AI','I use model APIs to build learning plans and interactive interview practice.'],
 ['Cloud security','I want to understand how identities and permissions work across cloud services.']]}
];
export const projects=[
 {name:'CYVORA 3D Globe · Featured',cat:'Cybersecurity',icon:'shield',status:'Live',color:'#75eaff',tech:['React','Three.js','Supabase'],
 desc:'Explore public security advisories, monitor service health and build interactive 3D scenes.',
 story:'I built CYVORA around a live advisory feed and a creative studio. Visitors can explore both without signing in.',
 focus:'Try the Liquid Glass controls on Home, then open Security to explore the latest advisories.',link:'https://cyvora-anuj-goyal.vercel.app/',cta:'Launch main 3D globe'},
 {name:'CYVORA Security Overview',cat:'Cybersecurity',icon:'shield',status:'Live',color:'#91e9c0',tech:['Security','Advisories'],
 desc:'Explore the CYVORA security overview and public advisory information.',
 story:'This security overview brings public vulnerability information and learning resources together.',
 focus:'Open the overview to explore its current tools.',link:'https://anuj-goyal-cyvora.vercel.app/',cta:'Open overview'},
 {name:'CYVORA Workspace',cat:'Cybersecurity',icon:'layers',status:'Live',color:'#8cc8ff',tech:['Workspace','3D','Learning'],
 desc:'Open the CYVORA workspace for security tools, lessons and interactive scenes.',
 story:'This workspace brings together security exploration, learning and visual tools.',
 focus:'Open the workspace to browse its tools.',link:'https://anuj-goyal-cyvora.vercel.app/workspace/cyvora.html',cta:'Open workspace'},
 {name:'CYVORA · NEXUS 3D',cat:'Cybersecurity',icon:'globe',status:'In development',color:'#42f59a',tech:['Canvas','3D UI','Web Crypto'],
 desc:'An interactive 3D workspace for exploring cybersecurity concepts through motion and visualisation.',
 story:'I started with a creative 3D playground. I’m now using it to explore how a security interface could show connections and events without burying the viewer in text.',
 focus:'My current challenge is keeping the controls responsive on a laptop with integrated graphics. The globe in this portfolio is a separate experiment in lightweight 3D rendering.',link:'cyvora.html',cta:'Open CYVORA'},
 {name:'GradLaunch AI',cat:'AI platform',icon:'rocket',status:'2nd place · Build Anything 2026',color:'#64dcff',tech:['React','Node.js','UnoRouter'],
 desc:'Our second-place entry in CircuitFeed’s Build Anything Hackathon 2026 brings six AI career tools together.',
 story:'For the CircuitFeed hackathon, I wanted to help students get from a job goal to a concrete first step. The tools cover career advice, skill gaps, learning plans, résumé analysis, mock interviews and chat.',
 focus:'I connected a React and TypeScript frontend to Node.js and Express, working on API access, CORS and deployment across Vercel and Render. Interactive diagrams let students zoom and pan through their learning plan.',repo:'gradlaunch-ai',demo:'https://gradlaunch-ai-xi.vercel.app/'},
 {name:'NICO Career Hub',cat:'Web application',icon:'layers',status:'Student project',color:'#bd94ff',tech:['TypeScript','Vite','Gemini'],
 desc:'A place to explore internships, compare skills with job listings and practise interview questions.',
 story:'A student looking for an internship often has to move between a job board, a résumé editor and interview notes. This project brings the search and preparation steps into one interface.',
 focus:'I worked on the student experience, including career guidance and mock interviews. Handling résumé text made me curious about what an application really needs to keep.',repo:'career-fit-explorer',demo:'https://career-fit-explorer.vercel.app/'},
 {name:'ResolveAI Nexus',cat:'Customer support',icon:'chat',status:'Hackathon prototype',color:'#ffcd84',tech:['Policy rules','Synthetic data'],
 desc:'A returns assistant that checks a request against store policy and flags unclear cases for a human reviewer.',
 story:'For Future AGI Hacks, the question was how a support agent should handle uncertainty in a return request.',
 focus:'The prototype uses synthetic orders and local rules. It can demonstrate a review decision without processing real payments or using customer data.',repo:'RESOLVEAI-NEXUS'}
];
export const historySnapshot={
  "gradlaunch-ai": [
    [
      "2026-12-11",
      "909f827acfeff31829844b5ee8b6f8c3d83452d1",
      "Finalize GradLaunch AI interactive visualizations and production stability"
    ],
    [
      "2026-12-10",
      "0f2b42df2d48274d192289eaeb4a8888f43abb64",
      "Enable secure public AI access"
    ],
    [
      "2026-12-10",
      "6b6c21665fe5f2d370a43b9d74ca48bf4a82062b",
      "Upgrade GradLaunch AI with interactive 3D visualizations and flowcharts"
    ],
    [
      "2026-12-10",
      "16874e6c520e3756eedd2e4a479e16a70bd2f5f9",
      "Add session-based demo access protection"
    ],
    [
      "2026-12-10",
      "15bf3a6c668f3aefaee069bda9c76ed7b7ea5ed7",
      "Connect frontend to deployed Render backend"
    ],
    [
      "2026-12-09",
      "03fe9aad25a115c4cf7b73b4c91aa171afeb6260",
      "Improve API access security"
    ],
    [
      "2026-12-09",
      "cb05d5fc141f0ef6327c48a603c63e5ed6f81cde",
      "Add backend security and API access protection"
    ],
    [
      "2026-12-09",
      "c5fbfb46aeb46a98c9702bbb72cc64bed60357b8",
      "Prepare backend for Render deployment"
    ],
    [
      "2026-12-09",
      "7817034d85f51eb112b1a82b68816c8c121403f6",
      "Initial release of GradLaunch AI"
    ]
  ],
  "career-fit-explorer": [
    [
      "2026-12-03",
      "88bd6f028aa918edda11f5c6468b6ae729efb601",
      "Update vite.config.ts"
    ],
    [
      "2026-12-03",
      "306698c7922e36c5a78155621e71b0d6ac252e04",
      "Update Readme.md"
    ]
  ]
};
