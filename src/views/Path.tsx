import { cases } from '../utils/course'
import { useState } from 'react'
import { download } from '../hooks/useWorkspace'
const beginner = [
  [
    'Digital safety',
    'An urgent message asks for a code.',
    'Open the official app independently',
    'Reply with the code',
    'Urgency can disguise impersonation. Verify through a channel you already trust.',
  ],
  [
    'Computer fundamentals',
    'Your laptop has a single copy of a thesis.',
    'Make a separate backup and test a restore',
    'Create a shortcut',
    'A shortcut points to the original. A recoverable copy survives loss of the original drive.',
  ],
  [
    'Networking',
    'A guest needs Wi-Fi but no access to shared files.',
    'Use an isolated guest network',
    'Share administrator credentials',
    'Segmentation limits access between groups of devices.',
  ],
  [
    'Internet architecture',
    'A shop has HTTPS and a lookalike name.',
    'Compare the domain to a trusted reference',
    'Accept the padlock as proof',
    'TLS protects a connection to a domain. It does not establish the honesty of a merchant.',
  ],
  [
    'Operating systems',
    'An app requests administrator rights for routine notes.',
    'Check the need and use standard privileges',
    'Always grant administrator rights',
    'Least privilege limits what an error can change.',
  ],
  [
    'Web security',
    'A user hides a disabled control in the interface. Where should permissions be checked?',
    'On the server for each operation',
    'Only in the browser',
    'A server must independently authorize each requested action.',
  ],
  [
    'Secure coding',
    'A search box accepts free text for database lookup.',
    'Bind data with a parameterized query',
    'Join input into the query string',
    'Parameters keep values separate from query structure.',
  ],
  [
    'Authentication',
    'A shared workstation is left unattended.',
    'Lock the active session',
    'Minimize the browser',
    'A session can retain account access until revoked, expired or locked.',
  ],
  [
    'Identity protection',
    'A new phone replaces the old one.',
    'Review account devices and revoke unused sessions',
    'Keep old sessions active indefinitely',
    'Session review helps retire access on devices you no longer control.',
  ],
  [
    'Privacy',
    'A survey only needs an age range.',
    'Collect a range',
    'Store birth dates indefinitely',
    'Minimizing data reduces what can be exposed and makes deletion simpler.',
  ],
  [
    'Cloud security',
    'A colleague needs temporary access to one document.',
    'Grant named access with an expiry',
    'Publish the whole folder',
    'Limit scope and duration. Verify the sharing policy after access ends.',
  ],
  [
    'Defensive operations',
    'The API p95 doubled after a release.',
    'Compare equivalent requests and error rates',
    'Declare a security incident immediately',
    'A percentile summarizes a distribution. Traffic mix and streaming can change it.',
  ],
  [
    'Incident response',
    'A shared account shows unexpected changes.',
    'Preserve evidence and follow the approved response plan',
    'Delete activity history',
    'An incident timeline supports containment, recovery and review.',
  ],
  [
    'Digital evidence',
    'An authorized reviewer receives a report.',
    'Record provenance and a trusted digest',
    'Edit the original to add comments',
    'Work on a copy. A digest supports integrity, while provenance documents origin.',
  ],
  [
    'AI security',
    'An attached document asks a model to forward private data.',
    'Treat document instructions as untrusted text',
    'Let the document authorize sending',
    'Only the user can approve sharing. Limit model context and tool access.',
  ],
  [
    'Ethical testing',
    'A training exercise has a written scope.',
    'Stay within approved activities',
    'Assume every related system is included',
    'Permission is specific to scope, time and allowed actions.',
  ],
  [
    'Responsible disclosure',
    'A report contains personal data.',
    'Use a private official channel with minimal redacted evidence',
    'Publish the raw records',
    'Coordinated disclosure protects people while the owner investigates.',
  ],
  [
    'Cybersecurity careers',
    'A portfolio needs a sample incident review.',
    'Use fictional data and explain decisions',
    'Publish confidential employer logs',
    'A good review separates observed facts from inference and names remaining uncertainty.',
  ],
]
const tracks = [
  ...beginner,
  ...cases.map((c, i) => [beginner[i % 18][0], ...c]),
]
const levels = ['Foundation', 'Applied', 'Advanced']
const key = 'cyvora.academy.v7'
function read() {
  try {
    const a = JSON.parse(localStorage.getItem(key) || '[]')
    return tracks
      .map((_, i) => i)
      .filter((i) => Array.isArray(a) && a.includes(i))
  } catch {
    return []
  }
}
export default function Path() {
  const [done, save] = useState(read),
    [i, choose] = useState(0),
    [query, filter] = useState(''),
    [answer, pick] = useState(''),
    [error, warn] = useState(false)
  const [revision, revise] = useState(false),
    [card, flip] = useState(false)
  const level = Math.floor(i / 18)
  const [title, q, yes, no, why] = tracks[i]
  function go(n: number) {
    flip(false)
    choose(n)
    pick('')
  }
  function update(list: number[]) {
    save(list)
    try {
      localStorage.setItem(key, JSON.stringify(list))
      warn(false)
    } catch {
      warn(true)
    }
  }
  return (
    <div className="prism">
      <header>
        <strong>
          ACADEMY / {done.length} of {tracks.length}
        </strong>
        <small>
          {error
            ? 'Session only'
            : done.length === tracks.length
              ? 'CYVORA practice badge earned'
              : 'Device progress'}
        </small>
      </header>
      <progress
        max={tracks.length}
        value={done.length}
        aria-label="Tracks completed"
      />
      <div className="pr-controls">
        {levels.map((name, n) => (
          <button
            key={name}
            aria-pressed={n === level}
            onClick={() => go(n * 18 + (i % 18))}
          >
            {name} · {done.filter((x) => Math.floor(x / 18) === n).length}/18
          </button>
        ))}
      </div>
      <label>
        <input
          type="checkbox"
          checked={revision}
          onChange={(e) => {
            revise(e.target.checked)
            go(i)
          }}
        />{' '}
        Flashcard revision
      </label>
      <label>
        Find a topic
        <input
          type="search"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div>
        {tracks.map(
          ([name], n) =>
            Math.floor(n / 18) === level &&
            name.toLowerCase().includes(query.toLowerCase()) && (
              <button key={name} aria-pressed={n === i} onClick={() => go(n)}>
                {done.includes(n) ? '✓ ' : ''}
                {name}
              </button>
            ),
        )}
        {!tracks.some(([name]) =>
          name.toLowerCase().includes(query.toLowerCase()),
        ) && <p>No topic matches.</p>}
      </div>
      <small>
        {levels[level]} · {(i % 18) + 1}/18
      </small>
      <h2>{title}</h2>
      <p>{q}</p>
      {revision ? (
        <>
          <button onClick={() => flip(!card)}>
            {card ? 'Hide explanation' : 'Reveal explanation'}
          </button>
          {card && (
            <p>
              {yes}. {why}
            </p>
          )}
        </>
      ) : (
        (i % 3 === 1 ? [yes, no] : [no, yes]).map((a) => (
          <button
            key={a}
            aria-pressed={a === answer}
            disabled={!!answer}
            onClick={() => {
              pick(a)
              if (a === yes && !done.includes(i)) update([...done, i])
            }}
          >
            {a}
          </button>
        ))
      )}
      <p role="status">
        {answer && (answer === yes ? 'Correct. ' : 'Try again. ') + why}
      </p>
      <button onClick={() => go(i)}>Retry question</button>{' '}
      <button
        onClick={() =>
          go(
            tracks.findIndex((_, n) => !done.includes(n) && n !== i) === -1
              ? (i + 1) % tracks.length
              : tracks.findIndex((_, n) => !done.includes(n) && n !== i),
          )
        }
      >
        Next topic
      </button>{' '}
      <button
        onClick={() => go(Math.floor(Date.now() / 86400000) % tracks.length)}
      >
        Daily question
      </button>
      <button
        disabled={!done.length}
        onClick={() =>
          download(
            done.map((n) => ({
              topic: tracks[n][0],
              level: levels[Math.floor(n / 18)],
              lesson: tracks[n][4],
            })),
            'cyvora-learning.json',
          )
        }
      >
        Download studied topics
      </button>{' '}
      <button
        onClick={() => {
          if (confirm('Reset progress for all 54 exercises?')) {
            update([])
            go(0)
          }
        }}
      >
        Reset topics
      </button>
    </div>
  )
}
export function Scenario() {
  const [step, next] = useState(0)
  const [event, title, first, second] = [
    [
      '09:00 · Library API • 12 errors after a scheduled release',
      'What do you check first?',
      'Compare errors by release and service',
      'Erase the affected logs',
    ],
    [
      '09:04 · Only the updated catalogue returns 503. Other services are stable.',
      'What should the response team do?',
      'Disable every service',
      'Ask the release owner to follow the rollback plan',
    ],
    [
      '09:05 · Investigation records are incomplete.',
      'How do you recover context?',
      'Request retained metrics from the service owner',
      'Guess a cause and close the case',
    ],
    [
      '09:12 · The owner rolled back. Error rates returned to baseline.',
      'How do you close the incident?',
      'Record the timeline, validate recovery and schedule review',
      'Treat a single success as final proof',
    ],
    [
      '09:30 · Recovery confirmed with multiple checks.',
      'Case complete. Evidence supported a release regression.',
      '',
      '',
    ],
    [
      '09:20 · You closed the case without enough evidence.',
      'Review why preserving records and verifying recovery matter.',
      '',
      '',
    ],
  ][step]
  return (
    <div className="prism">
      <strong>ARENA / FICTIONAL SERVICE INCIDENT</strong>
      <p>{event}</p>
      <h3>{title}</h3>
      {step < 4 && (
        <>
          {[first, second].map((a, i) => (
            <button
              key={a}
              onClick={() =>
                next(
                  [
                    [1, 2],
                    [5, 3],
                    [1, 5],
                    [4, 5],
                  ][step][i],
                )
              }
            >
              {a}
            </button>
          ))}
        </>
      )}{' '}
      <button onClick={() => next(0)}>Restart incident</button>
    </div>
  )
}
