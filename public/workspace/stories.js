import {media} from './post-media.js';
const demo=['Live platform','https://gradlaunch-ai-xi.vercel.app/'],code=['Source code','https://github.com/ANUJ14102007/gradlaunch-ai'];
const tryst=['TRYST referral','https://tryst-iitdelhi.org/login?referral_id=TRC2401612'];
const instagram=['TRYST on Instagram','https://www.instagram.com/tryst.iitd/'];
const u='https://unstop.com/';
export const stories=[
 ['gcVNVDgA','Projects','21 Dec 2026','Hackathon podium','Second place for GradLaunch AI',
 'Our team placed second at the 2026 Build Anything Hackathon, organised by CircuitFeed and powered by UnoRouter. We earned a Certificate of Achievement and $50 in API credits.',
 'I built it with Pratibha Bajaj, Sapna Kumari, Riya Bharti and Tanisha Sharma. We wanted students to leave with a concrete answer to one question. What should I learn today?',
 [['Official results','https://www.circuitfeed.tech/hackathon/build-with-unorouter?tab=results'],demo,code]],
 ['gYJ35apa','Campus','21 Dec 2026','TRYST ambassador','Representing TRYST ’27',
 'I joined IIT Delhi’s science and technology festival as a campus ambassador at IITM College of Engineering, Janakpuri.',
 'My role is to help students find coding, electronics and robotics events, and introduce them to people they can build with.',[tryst,instagram]],
 ['gXUaVaae','Campus','21 Dec 2026','E-Summit challenges','One queue, three approaches',
 'Imagine 200 students ordering lunch through a new app. They all choose the same pickup time. Did we just digitise the queue?',
 'At E-Summit ’27, IIT Roorkee, Mind the Product asks how to rethink the experience, DataForge looks at predicting demand and Productathon challenges teams to build a solution.',
 [['Mind the Product',u+'competitions/mtp-mind-the-product-esummit27-e-summit27-iit-roorkee-indian-institute-of-technology-roorkee-1828273'],['DataForge',u+'hackathons/dataforge-e-summit-27-e-summit27-iit-roorkee-indian-institute-of-technology-roorkee-1832285'],['Productathon',u+'competitions/productathon-e-summit-27-e-summit27-iit-roorkee-indian-institute-of-technology-roorkee-1832311']]],
 ['g-XAJm_v','Campus','19 Dec 2026','Festival guide','TRYST at IIT Delhi',
 'I shared the campus ambassador programme for TRYST ’27, scheduled for 29–31 January 2027, with students interested in technical competitions, design, business and workshops.',
 'The festival invitation includes my ambassador referral code TRC2401612.',[tryst,instagram]],
 ['grM4QH3d','Projects','16 Dec 2026','CaseQuest','Canam Pathfinder AI',
 'In the CaseQuest warm-up at E-Summit ’27, I worked on a business case for Canam Consultants. How could a student compare universities without getting lost in advice?',
 'My concept combines mobile recommendations, short explainers and expert counselling. Use the competition link below in place of the old poster QR. Referral code ES27CAP92225.',
 [['CaseQuest',u+'competitions/case-quest-e-summit-27-e-summit27-iit-roorkee-indian-institute-of-technology-roorkee-1832277/amp']]],
 ['guiCQ5sn','Campus','12 Dec 2026','E-Summit ’27','Entrepreneurship on campus',
 'As a campus ambassador for E-Summit ’27, organised by E-Cell IIT Roorkee, I help students discover competitions, startup exhibitions and internships.',
 'I’m learning how to reach a student community, organise outreach and make a business challenge easier to approach.',[]],
 ['gdHxm4gp','Projects','11 Dec 2026','Inside GradLaunch','Six tools for one career plan',
 'Career advice, a skill gap analysis, a personal roadmap, résumé feedback, a mock interview and chat sit side by side in GradLaunch AI.',
 'I used React, TypeScript, Vite, Node.js, Express and UnoRouter. Three.js, React Flow, Mermaid, Recharts and Cytoscape helped turn the results into maps, graphs and dashboards.',
 [demo,code]],
 ['gruXPvmj','Learning','26 Nov 2026','Workshop certificate','Learning with AWS builders',
 'I received a Certificate for Outstanding Participation at the Technical Workshop Session hosted by the AWS Student Builder Group at Delhi Institute of Technology & Management.',
 'My favourite part of a student workshop is being able to ask questions while other people are exploring the same technology.',[]]
].map(([id,type,date,short,title,lead,note,links])=>({id,type,date,short,title,lead,note,links,url:'https://lnkd.in/p/'+id,images:media[id].length?media[id]:[{src:'assets/posts/anuj.jpg',alt:'Anuj Goyal, campus ambassador for TRYST ’27',width:400,height:400}]}))
