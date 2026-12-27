const $=s=>document.querySelector(s);
const quizzes={
  inbox:[
    ['Spot the warning sign','Student support','Your university account will close in ten minutes. Reply with your one-time code to keep access.','What should you do?',['Reply with the code','Verify through the campus portal you already use','Forward the message to your class group'],1,'Use a known channel to check the request. Never share a one-time sign-in code.'],
    ['Check the sender','Campus placement desk','A message from an unfamiliar address promises a guaranteed internship. It asks for an urgent processing fee.','What is the safest next step?',['Check with the placement office directly','Pay before the deadline','Share your payment details'],0,'The guarantee and pressure to pay are warning signs. Confirm the opportunity independently.'],
    ['Protect your files','Shared document','A message says a classmate has shared lecture notes. It asks you to install a new program to read the file.','How should you respond?',['Install the program','Disable browser warnings','Ask the classmate through a familiar channel'],2,'Confirm the file with the sender using a separate channel. Unexpected software requests deserve extra care.']
  ],
  access:[
    ['Class project','Guest reviewer','A visitor needs to read your project report. Your team wants to keep the draft unchanged.','Which permission fits?',['View only','Edit the entire folder','Manage team members'],0,'View-only access lets the guest read the report without changing the draft.'],
    ['Study group','Peer feedback','A classmate needs to leave suggestions on a report without rewriting the original.','Which access should they get?',['Full ownership','Comment access','View only'],1,'Comments let your classmate give feedback while preserving the report.'],
    ['Campus event','Volunteer check-in','A volunteer needs to record arrivals at one event. The society also stores its finances and private member records.','What should the volunteer be able to do?',['Manage all records','Only read the attendance page','Edit this event’s attendance list'],2,'Restricting access to a single list gives the volunteer just enough control for this task.']
  ]
};
function quiz(name){
  let index=0,score=0;
  const panel=$('#'+name),list=quizzes[name];
  function render(){
    const [title,sender,text,prompt,answers,correct,why]=list[index];
    panel.innerHTML='<div><span class="kicker">Practice · '+(index+1)+' of '+list.length+'</span><h3>'+title+'</h3><div class="scenario"><strong>'+sender+'</strong><p>'+text+'</p></div></div><div class="options"><h3>'+prompt+'</h3>'+answers.map(x=>'<button>'+x+'</button>').join('')+'<div class="feedback" role="status"></div><button class="btn primary small" hidden>Next scenario</button></div>';
    const options=[...panel.querySelectorAll('.options > button:not(.btn)')],next=panel.querySelector('.btn');
    options.forEach((b,i)=>b.onclick=()=>{
      options.forEach(e=>e.disabled=true);
      b.className=i===correct?'right':'wrong';options[correct].className='right';if(i===correct)score++;
      panel.querySelector('.feedback').textContent=(i===correct?'Correct. ':'Take a closer look. ')+why;
      next.hidden=false;
      if(index===list.length-1)next.textContent='Score '+score+'/'+list.length+' · Try again';
      next.focus({preventScroll:true})
    });
    next.onclick=()=>{index++;if(index===list.length){score=0;index=0}render();panel.querySelector('.options button').focus({preventScroll:true})}
  }render()
}
export function initLab(){
  const bitfield=$('#bits');
  bitfield.innerHTML='<b></b>'.repeat(256);
  let version=0;
  const digest=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(a=>new Uint8Array(a));
  const hex=a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join('');
  async function compare(){
    const id=++version;
    try{
      const [a,b]=await Promise.all([digest($('#source').value),digest($('#modified').value)]);
      if(version!==id)return;
      let difference=0;
      for(let i=0;i<256;i++){
        const on=!!((a[i>>3]^b[i>>3])&(128>>(i%8)));
        if(on)difference++;bitfield.children[i].classList.toggle('changed',on)
      }
      $('#hash1').value=hex(a);$('#hash2').value=hex(b);
      $('#hashstatus').textContent=difference?difference+' of 256 bits changed':'Identical fingerprints · 0 bits changed';
    }catch{$('#hashstatus').textContent='Open the lab over HTTPS or localhost to compare fingerprints.'}
  }
  $('#source').oninput=$('#modified').oninput=compare;
  $('#match').onclick=()=>{$('#modified').value=$('#source').value;compare()};
  $('#reset').onclick=()=>{for(const el of [$('#source'),$('#modified')])el.value=el.defaultValue;compare()};compare();
  quiz('inbox');quiz('access');
  const controls=[...document.querySelectorAll('[data-lab]')];
  controls.forEach(b=>b.onclick=()=>controls.forEach(c=>{
    c.setAttribute('aria-pressed',c===b);$('#'+c.dataset.lab).hidden=c!==b
  }))
}
