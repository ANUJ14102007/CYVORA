import { useState } from 'react'
import { Camera, Folder, LockKeyhole, MapPin, Mic, ShieldCheck } from 'lucide-react'
import { FuturisticButton } from '../components/FuturisticButton'
import { LiquidGlass } from '../components/ui/LiquidGlass'
import './securityPractice.css'

const permissions = [
  { name: 'Camera', icon: Camera, task: 'Scan a printed code', use: 'Allow the camera just for the scan.' },
  { name: 'Microphone', icon: Mic, task: 'Record a voice note', use: 'Allow the microphone while recording, then stop recording when done.' },
  { name: 'Location', icon: MapPin, task: 'Find nearby stops', use: 'Try entering a stop manually or using approximate location.' },
]

function Vault() {
  const [task, setTask] = useState(0)
  const [access, setAccess] = useState(() => permissions.map(() => 'Unchecked'))
  return <>
    <LiquidGlass as="section" tilt={false}>
      <small>Local review · No device scan</small>
      <h2>Review app permissions</h2>
      <p>Pick one task. Check the app’s permissions in device settings and match them here. Choices clear when you leave.</p>
      <label>Task
        <select value={task} onChange={e => setTask(Number(e.target.value))}>
          {permissions.map(({ task }, i) => <option key={task} value={i}>{task}</option>)}
        </select>
      </label>
      {permissions.map(({ name, icon: Icon }, i) =>
        <label key={name} className="practice-permission">
          <span className="cy-row"><Icon size={16} aria-hidden="true"/>{name}</span>
          <select value={access[i]} onChange={e => setAccess(access.map((current, j) => i === j ? e.target.value : current))}>
            <option>Unchecked</option><option>Allowed</option><option>Blocked</option>
          </select>
        </label>)}
      <FuturisticButton magnetic={false} disabled={!access.some(value => value !== 'Unchecked')}
        onClick={() => setAccess(permissions.map(() => 'Unchecked'))}>Clear choices</FuturisticButton>
    </LiquidGlass>
    <LiquidGlass as="section" tilt={false}>
      <small>Based on your selections</small>
      <h2>Your privacy plan</h2>
      <div role="status">
        {permissions.map(({ name, use }, i) => <div key={name} className="practice-item">
          <strong className={access[i] === 'Allowed' && i !== task ? 'cy-warn' : ''}>{name} · {access[i]}</strong>
          <p>{i === task ? use
            : access[i] === 'Allowed' ? 'This task can work without this permission. If no other feature needs it, turn it off.'
            : access[i] === 'Blocked' ? 'Leave this permission off for this task.'
            : 'Check this permission first. This task can work without it.'}</p>
        </div>)}
      </div>
      <small>Make any changes yourself in device settings. CYVORA cannot read or change app permissions.</small>
    </LiquidGlass>
  </>
}

const claims = [
  { text: 'The library opens at 10 am on Saturday.', verdict: 'Supported', reason: 'The opening time matches the notice.' },
  { text: 'Visitors can borrow laptops on Saturday.', verdict: 'Contradicted', reason: 'The notice pauses laptop loans for the entire day.' },
  { text: 'Study rooms require a reservation.', verdict: 'Unverified', reason: 'The notice says nothing about reservations. Check a separate room policy before sharing this.' },
]

function Cortex() {
  const [answers, setAnswers] = useState(() => claims.map(() => ''))
  const checked = answers.filter(Boolean).length
  const correct = claims.filter((claim, i) => answers[i] === claim.verdict).length
  return <>
    <LiquidGlass as="section" tilt={false}>
      <small>SIMULATED · Fictional library notice</small>
      <h2>Check the original source</h2>
      <blockquote>“This Saturday, Elm Library will open from 10 am to 2 pm. Laptop loans will pause all day for maintenance.”</blockquote>
      <p>Compare each claim in this scripted AI summary with the notice. Use “Unverified” when the notice gives no answer.</p>
      {claims.map(({ text }, i) =>
        <label key={text}>{i + 1}. {text}
          <select value={answers[i]} onChange={e => setAnswers(answers.map((value, j) => i === j ? e.target.value : value))}>
            <option value="">Choose a verdict</option>
            <option>Supported</option><option>Contradicted</option><option>Unverified</option>
          </select>
        </label>)}
      <FuturisticButton magnetic={false} disabled={!checked} onClick={() => setAnswers(claims.map(() => ''))}>Reset exercise</FuturisticButton>
    </LiquidGlass>
    <LiquidGlass as="section" tilt={false}>
      <small>Local exercise · No model call</small>
      <h2>Evidence review</h2>
      <div role="status">
        <p>{checked} of {claims.length} reviewed · {correct} correct</p>
        {claims.map(({ text, verdict, reason }, i) => answers[i] &&
          <div key={text} className="practice-item">
            <strong className={answers[i] === verdict ? 'cy-pass' : 'cy-warn'}>
              Claim {i + 1} · {answers[i] === verdict ? 'Correct' : 'Review'} · {verdict}
            </strong>
            <p>{reason}</p>
          </div>)}
        {correct === claims.length && <p className="cy-win">All claims checked. Share the hours, flag the laptop pause and verify room access separately.</p>}
      </div>
      <small>For a real summary, check the publisher, date and exact wording before relying on a claim.</small>
    </LiquidGlass>
  </>
}

const roles = ['Visitor', 'Member', 'Editor']
const rules = [
  { name: 'Everyone', allows: roles, detail: 'Visitors and members can read drafts intended for editors. Restrict access at the server.' },
  { name: 'All signed-in users', allows: ['Member', 'Editor'], detail: 'Members can sign in too. The server also needs to check who has the editor role.' },
  { name: 'Editors only', allows: ['Editor'], detail: 'The server checks the editor role on every request. Visitors and other members stay outside the folder.' },
  { name: 'Nobody', allows: [], detail: 'Editors also lose the access they need. Allow the editor role so the team can work.' },
]

function Labs() {
  const [rule, setRule] = useState(rules[1])
  return <>
    <LiquidGlass as="section" tilt={false}>
      <small>SIMULATED · Fictional school newspaper</small>
      <h2>Protect the draft folder</h2>
      <p>Members can sign in to read published stories. Only editors should see drafts. Try different rules and follow each request through the server.</p>
      <div role="group" aria-label="Who can read drafts?">
        {rules.map(option =>
          <FuturisticButton key={option.name} className="cy-answer" magnetic={false} aria-pressed={rule === option}
            onClick={() => setRule(option)}>{option.name}</FuturisticButton>)}
      </div>
    </LiquidGlass>
    <LiquidGlass as="section" tilt={false}>
      <small>Request → Server check → Drafts</small>
      <h2>Access decisions</h2>
      <div role="status">
        {roles.map(role => {
          const allowed = rule.allows.includes(role)
          const Gate = allowed ? ShieldCheck : LockKeyhole
          return <div key={role} className="practice-path" data-allowed={allowed}>
            <span>{role}</span>
            <span className="practice-gate" aria-hidden="true"><Gate size={18}/></span>
            <strong className="cy-row"><Folder size={15} aria-hidden="true"/>{allowed ? 'Allowed' : 'Blocked'}</strong>
          </div>
        })}
        <p className={rule.allows.length === 1 && rule.allows.includes('Editor') ? 'cy-pass' : 'cy-warn'}>{rule.detail}</p>
      </div>
      <small>Local diagram only. No accounts, files or permissions change.</small>
    </LiquidGlass>
  </>
}

export default function SecurityPractice({ tool }: { tool: 'vault' | 'cortex' | 'labs' }) {
  return <div className="cy-grid security-practice">
    {tool === 'vault' ? <Vault/> : tool === 'cortex' ? <Cortex/> : <Labs/>}
  </div>
}
