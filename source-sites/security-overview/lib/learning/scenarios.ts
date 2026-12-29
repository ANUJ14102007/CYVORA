export type ScenarioDifficulty = 'Starter' | 'Intermediate' | 'Advanced'

export type ScenarioArtifact = {
  label: string
  kind: 'email' | 'log' | 'transcript'
  lines: { label?: string; text: string }[]
}

export type ScenarioOption = {
  id: string
  label: string
  correct: boolean
  feedback: string
}

export type ScenarioStep = {
  id: string
  heading: string
  prompt: string
  artifact?: ScenarioArtifact
  options: ScenarioOption[]
  conceptSlug: string
  takeaway: string
}

export type Scenario = {
  slug: string
  title: string
  subtitle: string
  difficulty: ScenarioDifficulty
  minutes: number
  focus: string
  summary: string
  objectives: string[]
  steps: ScenarioStep[]
  debrief: { heading: string; body: string }[]
  simulated: true
}

export const SCENARIOS: Scenario[] = [
  {
    slug: 'payroll-redirect',
    title: 'The payroll redirect',
    subtitle: 'A look-alike finance email, a matching phone call and a 4pm deadline',
    difficulty: 'Starter',
    minutes: 6,
    focus: 'Business email compromise',
    summary:
      'You work in payroll. An urgent request asks you to change an employee’s bank details before the run closes. Nothing in the message contains malware — the attack is entirely social.',
    objectives: [
      'Spot sender and reply-to mismatches that signal impersonation',
      'Choose a first action that does not engage the attacker',
      'Verify payment changes out-of-band and with a second approver',
      'Preserve original messages with headers as evidence',
    ],
    simulated: true,
    steps: [
      {
        id: 'sender',
        heading: 'Pause on the sender',
        prompt: 'Which detail is the strongest reason to distrust this message?',
        artifact: {
          label: 'Email as received — synthetic example',
          kind: 'email',
          lines: [
            { label: 'From', text: '"Elena Marsh (Finance Ops)" <elena.marsh@cyvora-finance.example>' },
            { label: 'Reply-To', text: '"Elena Marsh" <accounts@cyvora-finance-payroll.example>' },
            { label: 'To', text: 'payroll@harborview.example' },
            { label: 'Subject', text: 'URGENT: payroll bank details update before 4pm run' },
            {
              text: 'Hi Priya,\n\nFollowing yesterday’s audit review our payroll account has changed. Please update the direct deposit details for today’s run using the attached form, and confirm once done — the deadline is 4pm.\n\nThanks,\nElena\nFinance Operations',
            },
          ],
        },
        options: [
          {
            id: 'a',
            label: 'The email was sent during working hours, which is unusual for a scam.',
            correct: false,
            feedback:
              'Timing is not a reliable signal — most business email compromise arrives during business hours on purpose.',
          },
          {
            id: 'b',
            label: 'The Reply-To domain differs from the sender domain and both imitate a finance address.',
            correct: true,
            feedback:
              'Correct. The sender domain and Reply-To domain are different look-alike domains. Replies would quietly go to the attacker, and the display name is doing the trust work.',
          },
          {
            id: 'c',
            label: 'The message greets the reader by first name.',
            correct: false,
            feedback:
              'Using a first name is normal in legitimate internal email. Personalisation alone proves nothing either way.',
          },
          {
            id: 'd',
            label: 'The message has an attachment.',
            correct: false,
            feedback:
              'Attachments are routine. The problem here is not the file — it is the mismatched domains combined with a rushed payment change.',
          },
        ],
        conceptSlug: 'business-email-compromise',
        takeaway:
          'Impersonation hides in tiny details: compare the sender domain with the Reply-To domain, not the display name.',
      },
      {
        id: 'first-action',
        heading: 'Choose your first action',
        prompt: 'The payroll run closes at 4pm. What do you do first?',
        options: [
          {
            id: 'a',
            label: 'Reply to Elena and ask whether the request is genuine.',
            correct: false,
            feedback:
              'Replying engages the attacker and confirms your mailbox is live. Worse, the reply is routed to the attacker-controlled Reply-To address.',
          },
          {
            id: 'b',
            label: 'Hold the change, report the message with your “report phishing” tool, then call Elena on the number in your own directory.',
            correct: true,
            feedback:
              'Correct. Reporting quarantines the message for others, holding the change protects the payment, and calling a known directory number verifies the request out-of-band.',
          },
          {
            id: 'c',
            label: 'Forward the message to a colleague and ask what they think.',
            correct: false,
            feedback:
              'Forwarding spreads the malicious message and delays a decision. A reporting button alerts the right team without passing the email around.',
          },
          {
            id: 'd',
            label: 'Update the bank details, but flag the message for review afterwards.',
            correct: false,
            feedback:
              'Once a payee change is submitted, the money can leave quickly. Review afterwards is too late — hold and verify first.',
          },
        ],
        conceptSlug: 'phishing',
        takeaway:
          'Report, hold, verify out-of-band. Never use the contact details supplied by the suspicious message.',
      },
      {
        id: 'callback',
        heading: 'A call from “the CFO”',
        prompt: 'Minutes later you receive this call. What do you do?',
        artifact: {
          label: 'Phone call transcript — synthetic example',
          kind: 'transcript',
          lines: [
            { label: 'Caller ID', text: 'Finance Ops — number withheld' },
            {
              text: 'Caller: “Hi Priya, it’s Daniel from Finance. Elena mentioned the bank change hasn’t gone through yet. We really need it before the 4pm run — can you process it now? I’ll approve it retroactively.”',
            },
          ],
        },
        options: [
          {
            id: 'a',
            label: 'Process the change — the caller says he is from Finance and the deadline is real.',
            correct: false,
            feedback:
              'The second contact increases urgency, not trust. Anyone can claim to be from Finance on a withheld number.',
          },
          {
            id: 'b',
            label: 'Ask the caller to email from his own address to confirm.',
            correct: false,
            feedback: 'Email is the channel the attacker already controls. Confirmation must not depend on it.',
          },
          {
            id: 'c',
            label: 'Decline the change and call Daniel back on the number stored in the staff directory, with a second approver for any payee change.',
            correct: true,
            feedback:
              'Correct. Two independent controls: an out-of-band callback to a directory number, and dual approval for payee changes. Pressure is a reason to slow down, not to comply.',
          },
          {
            id: 'd',
            label: 'Transfer the caller to a colleague’s voicemail.',
            correct: false,
            feedback:
              'That only delays the problem. The attempt should be refused clearly and reported so the same pretext is not reused against teammates.',
          },
        ],
        conceptSlug: 'social-engineering',
        takeaway:
          'Verification uses channels you control — a directory number and a second approver — never contact details from the caller.',
      },
      {
        id: 'evidence',
        heading: 'Document for the incident lead',
        prompt: 'You have reported the attempt. Which action best preserves evidence?',
        options: [
          {
            id: 'a',
            label: 'Delete the message so nobody else can click it.',
            correct: false,
            feedback:
              'Deleting destroys headers and timing evidence. Use your “report phishing” button — it quarantines the message while keeping a copy for investigators.',
          },
          {
            id: 'b',
            label: 'Save the original message with full headers, note the call details and what was requested in the incident record.',
            correct: true,
            feedback:
              'Correct. Original headers, timestamps, caller details and the exact request let investigators trace the campaign and warn others.',
          },
          {
            id: 'c',
            label: 'Screenshot only the signature block for reference.',
            correct: false,
            feedback: 'A partial screenshot loses headers, routing and timing — the parts that actually identify the attacker.',
          },
          {
            id: 'd',
            label: 'Write everything down from memory at the end of the week.',
            correct: false,
            feedback: 'Details fade quickly. Record facts as they are observed and clearly label anything unverified.',
          },
        ],
        conceptSlug: 'incident-response',
        takeaway:
          'Evidence is original messages, headers, times and exact requests. Report instead of deleting.',
      },
    ],
    debrief: [
      {
        heading: 'What the attacker relied on',
        body: 'A look-alike sender domain, a mismatched Reply-To, an urgent deadline and a follow-up phone call. There was no malware at all — the attack depended on speed and trust.',
      },
      {
        heading: 'The controls that break it',
        body: 'Out-of-band verification on a directory number, two-person approval for payee changes, and a one-click report path that quarantines the message without spreading it.',
      },
      {
        heading: 'What good documentation looks like',
        body: 'The original message with full headers, timestamps of email and call, the exact request, and the actions you took. Guesses are labelled as notes and separated from facts.',
      },
    ],
  },
  {
    slug: 'locked-files-0912',
    title: 'Locked files at 09:12',
    subtitle: 'Bulk renames, deleted shadow copies and a ransom note on a shared drive',
    difficulty: 'Intermediate',
    minutes: 8,
    focus: 'Ransomware containment & evidence',
    summary:
      'Alerts fire on a file server during a busy morning. You are first on the triage call and must decide what the signals mean, how to contain safely and how to communicate.',
    objectives: [
      'Recognise ransomware indicators in a mixed alert stream',
      'Choose isolation over shutdown to preserve memory evidence',
      'Brief stakeholders through out-of-band channels',
      'Record the details investigators need first',
    ],
    simulated: true,
    steps: [
      {
        id: 'signals',
        heading: 'Read the first alerts',
        prompt: 'Which observation is the strongest early indicator of ransomware?',
        artifact: {
          label: 'EDR and server alerts — synthetic example',
          kind: 'log',
          lines: [
            { text: '09:12:04  FILESERVER02  File rename burst: 1,284 files renamed in 45s (*.docx → *.docx.lckd)' },
            { text: '09:12:09  FILESERVER02  Unsigned process C:\\Users\\Public\\svchost_update.exe — parent wscript.exe' },
            { text: '09:12:21  DC01          vssadmin.exe delete shadows /all /quiet — run by svc_backup' },
            { text: '09:12:26  FILESERVER02  Outbound TCP 445 → 10.40.6.18:445 blocked; TCP 443 → 203.0.113.24 allowed' },
            { text: '09:12:31  MAIL01        Possible ransom note "README_RESTORE.txt" created in Shared\\Finance' },
          ],
        },
        options: [
          {
            id: 'a',
            label: 'The files were renamed during working hours.',
            correct: false,
            feedback: 'Working-hours activity is when most users and backups are busy — it is not a discriminator.',
          },
          {
            id: 'b',
            label: 'Shadow copies were deleted quietly, files were renamed in bulk and a ransom note appeared on shared storage.',
            correct: true,
            feedback:
              'Correct. Deleting recovery snapshots is a deliberate act that almost only appears in ransomware playbooks; bulk renaming and a note confirm it.',
          },
          {
            id: 'c',
            label: 'One outbound connection to port 445 was blocked.',
            correct: false,
            feedback: 'That connection was blocked — it is a containment success, not the defining signal.',
          },
          {
            id: 'd',
            label: 'The rename happened on a file server.',
            correct: false,
            feedback: 'File servers are where shared documents live; countless benign processes touch them. Look at what the activity did, not where.',
          },
        ],
        conceptSlug: 'ransomware',
        takeaway:
          'Run through the chain of evidence: bulk encryption-like renames, recovery deletion and a ransom note. One alert is noise; three together are an incident.',
      },
      {
        id: 'contain',
        heading: 'First containment decision',
        prompt: 'FILESERVER02 is still encrypting shared folders. What should the first responder do?',
        options: [
          {
            id: 'a',
            label: 'Shut the file server down immediately to stop encryption.',
            correct: false,
            feedback:
              'Powering off destroys volatile memory (running processes, keys, network sessions) that investigators rely on. Isolation stops encryption while keeping the evidence intact.',
          },
          {
            id: 'b',
            label: 'Reimage the file server right away and restore from last night’s backup.',
            correct: false,
            feedback:
              'Reimaging destroys the evidence needed to find how the attacker entered. If the entry path is still open, the next server is compromised too.',
          },
          {
            id: 'c',
            label: 'Isolate FILESERVER02 from the network using the EDR or network control, preserve memory and logs, then escalate.',
            correct: true,
            feedback:
              'Correct. Isolation cuts the encryption’s reach and its command channel while preserving memory and logs. Escalation brings in the incident response lead.',
          },
          {
            id: 'd',
            label: 'Email everyone in the company telling them to unplug their laptops.',
            correct: false,
            feedback:
              'Panic by email can tip off the attacker if email is compromised. Follow your incident lead’s out-of-band communication plan.',
          },
        ],
        conceptSlug: 'edr',
        takeaway:
          'Contain safely: isolate rather than power off, preserve volatile evidence, and only the incident lead directs broader actions.',
      },
      {
        id: 'comms',
        heading: 'Who needs to know — and how?',
        prompt: 'The attacker may still have access to an email account. How do you start communication?',
        options: [
          {
            id: 'a',
            label: 'Send a detailed email thread to all staff from the affected account.',
            correct: false,
            feedback: 'If email is compromised, that hands the attacker your incident details and timeline.',
          },
          {
            id: 'b',
            label: 'Post the full incident in the company chat channel so everyone can help.',
            correct: false,
            feedback:
              'Broad chat channels are not out-of-band if the attacker is watching collaboration tools, and broad visibility can spread speculation.',
          },
          {
            id: 'c',
            label: 'Call the incident lead and department heads on the phone or an approved out-of-band channel, share only the facts needed, and preserve mail logs.',
            correct: true,
            feedback:
              'Correct. Out-of-band comms keep the conversation away from potentially compromised systems. Need-to-know limits spread of sensitive details.',
          },
          {
            id: 'd',
            label: 'Message the address on the ransom note asking what happened.',
            correct: false,
            feedback:
              'Never negotiate or engage directly at this stage. Recovery, legal and payment decisions belong to leadership and specialists.',
          },
        ],
        conceptSlug: 'incident-response',
        takeaway:
          'Assume the attacker can still read email. Use out-of-band channels and share facts on a need-to-know basis.',
      },
      {
        id: 'record',
        heading: 'Evidence for the report',
        prompt: 'Which set of details belongs in the incident record right now?',
        options: [
          {
            id: 'a',
            label: 'The alert timestamps, affected hostname, unsigned process path, shadow-copy deletion command, network destination and who isolated the host.',
            correct: true,
            feedback:
              'Correct. Times, hosts, processes, commands and containment actions form the investigative spine of the record and the report.',
          },
          {
            id: 'b',
            label: 'Only the text of the ransom note.',
            correct: false,
            feedback: 'The note is one data point. Investigators need the activity that led up to it.',
          },
          {
            id: 'c',
            label: 'Your recollection that the file server “probably” had finance data on it.',
            correct: false,
            feedback: 'Label speculation as a note, separate from facts. Unverified guesses in the record can mislead responders.',
          },
          {
            id: 'd',
            label: 'A summary saying “IT is handling it”.',
            correct: false,
            feedback: 'That records no evidence and no actions — useless for recovery or learning.',
          },
        ],
        conceptSlug: 'incident-response',
        takeaway: 'Record facts as they are observed: time, host, process, action and who did what.',
      },
    ],
    debrief: [
      {
        heading: 'What the alert stream showed',
        body: 'Mass renames, an unsigned binary running from a public folder, quiet deletion of shadow copies and a dropper note. Taken together they describe ransomware in progress, not a permissions bug.',
      },
      {
        heading: 'Why isolation beat shutdown',
        body: 'Encryption stops the moment the host loses the network. Powering off also wipes volatile memory that can reveal how the attacker got in and what else they touched.',
      },
      {
        heading: 'The human side',
        body: 'Out-of-band communication, one clear incident lead, and a record of verified facts keep the response calm. Do not negotiate, and let trained responders decide on recovery options.',
      },
    ],
  },
  {
    slug: 'helpdesk-callback',
    title: 'The helpdesk callback',
    subtitle: 'Eleven denied push prompts, a lost phone and a 9am meeting',
    difficulty: 'Intermediate',
    minutes: 7,
    focus: 'MFA fatigue & helpdesk social engineering',
    summary:
      'A field sales employee calls the helpdesk asking for their second factor to be reset. Earlier that morning their account generated a burst of denied MFA prompts. You have to connect the dots.',
    objectives: [
      'Connect repeated denied MFA prompts to a likely password compromise',
      'Verify a caller without trusting contact details they supply',
      'Respond to MFA fatigue without disabling protection',
      'Use an approved, time-limited recovery path under pressure',
    ],
    simulated: true,
    steps: [
      {
        id: 'pattern',
        heading: 'Look at the full picture',
        prompt: 'What is most likely happening here?',
        artifact: {
          label: 'Helpdesk ticket and identity log — synthetic example',
          kind: 'transcript',
          lines: [
            {
              label: 'Ticket #4821 — opened 07:58',
              text: 'Caller: “This is Marcus from field sales. My phone broke and I can’t approve sign-in prompts. I keep getting repeated Microsoft sign-in notifications on my laptop. Please reset my MFA — I have a client meeting at 9.”',
            },
            { label: 'Identity check', text: 'Caller could not confirm payroll number; asked us to “call back on my mobile: 0770 900 412”.' },
            { label: 'Account', text: 'm.chen@harborview.example — Field Sales — MFA: authenticator push with number matching' },
            { label: 'Identity log', text: '11 denied push prompts for m.chen between 07:31 and 07:52 (source: unfamiliar geo).' },
          ],
        },
        options: [
          {
            id: 'a',
            label: 'The user forgot their password, so the helpdesk should reset MFA to unblock them.',
            correct: false,
            feedback:
              'Eleven denied prompts are not forgetfulness. They are someone repeatedly trying to satisfy the second factor — MFA fatigue.',
          },
          {
            id: 'b',
            label: 'Someone likely has the user’s password and is pushing MFA prompts, while also trying to talk the helpdesk into removing the second factor.',
            correct: true,
            feedback:
              'Correct. Treat the prompt burst and the reset request as one coordinated attempt: steal the password, fatigue the user, then social-engineer the helpdesk if that fails.',
          },
          {
            id: 'c',
            label: 'The authenticator app is out of date and should be reinstalled.',
            correct: false,
            feedback: 'App problems do not produce a burst of denied prompts from an unfamiliar location.',
          },
          {
            id: 'd',
            label: 'The user is off the VPN so sign-in is failing normally.',
            correct: false,
            feedback: 'Off-VPN sign-in attempts do not explain prompts being denied or a request to remove MFA.',
          },
        ],
        conceptSlug: 'mfa-fatigue',
        takeaway:
          'A burst of denied MFA prompts means someone is trying to authenticate. The follow-up helpdesk call may be the same attack.',
      },
      {
        id: 'verify',
        heading: 'Verify the caller',
        prompt: 'Before making any account change, how do you verify the person on the phone?',
        options: [
          {
            id: 'a',
            label: 'Call back on the mobile number they gave you.',
            correct: false,
            feedback:
              'A contact number supplied by the caller could belong to the attacker or an accomplice. Verification must use a channel you already trust.',
          },
          {
            id: 'b',
            label: 'Ask for their manager’s name and accept it if they answer quickly.',
            correct: false,
            feedback: 'Manager names are easy to find. Speed of answer is not evidence of identity.',
          },
          {
            id: 'c',
            label: 'Use a verified contact method from the directory — a callback to the number on record or confirmation from the manager — and do not remove MFA based on this call.',
            correct: true,
            feedback:
              'Correct. Independent verification through records and the manager confirms identity. Removing MFA is never an option offered on this call.',
          },
          {
            id: 'd',
            label: 'Ask them to read out a one-time code from their authenticator app.',
            correct: false,
            feedback:
              'Codes must never be read aloud to support. Asking for one trains users to share codes — a classic phishing target.',
          },
        ],
        conceptSlug: 'social-engineering',
        takeaway: 'Verify through records and managers — never through contact details or codes supplied by the caller.',
      },
      {
        id: 'advice',
        heading: 'The real user calls in',
        prompt:
          'Twenty minutes later the genuine m.chen calls on the number on file. They did not request any prompts and can still sign in. What do you advise?',
        options: [
          {
            id: 'a',
            label: 'Approve one prompt so the requests stop.',
            correct: false,
            feedback: 'Approving a prompt may hand an attacker the session they are waiting for.',
          },
          {
            id: 'b',
            label: 'Deny all prompts, change the password from a trusted device, sign out of all sessions, report it to security and review sign-in logs for any successes.',
            correct: true,
            feedback:
              'Correct. The password is presumed compromised. Changing it ends the attacker’s attempt to log in, revoking sessions removes any that succeeded, and logs confirm what happened.',
          },
          {
            id: 'c',
            label: 'Disable MFA temporarily so the prompts stop.',
            correct: false,
            feedback: 'Removing the second factor while someone is actively trying to sign in makes the account easier to take over.',
          },
          {
            id: 'd',
            label: 'Ask them to wait until tomorrow and see if the prompts stop.',
            correct: false,
            feedback: 'Every extra prompt is another chance the attacker succeeds. Act now.',
          },
        ],
        conceptSlug: 'two-factor',
        takeaway:
          'MFA prompts you did not start mean your password is known to someone else. Reset the password, revoke sessions, review logs.',
      },
      {
        id: 'pressure',
        heading: 'The urgent meeting',
        prompt: 'The caller keeps pressing for MFA to be reset before 9am. What outcome is right for the helpdesk?',
        options: [
          {
            id: 'a',
            label: 'Disable MFA for one hour and re-enable it later.',
            correct: false,
            feedback: 'Even a short window with MFA off is exactly what the attacker needs. Never trade security for a deadline.',
          },
          {
            id: 'b',
            label: 'Reset the password and remove MFA because the push is blocked.',
            correct: false,
            feedback: 'Removing MFA is the attacker’s goal. If identity is verified, use the approved recovery method — not a weakened account.',
          },
          {
            id: 'c',
            label: 'No MFA removal. Use the approved recovery path: verified identity, time-limited access pass or hardware token, manager approval, and a ticket note. Escalate the prompt burst as a possible compromise.',
            correct: true,
            feedback:
              'Correct. A time-limited pass restores access with a known expiry, identity is verified independently, and the attack is escalated for investigation.',
          },
          {
            id: 'd',
            label: 'Email the caller a new password.',
            correct: false,
            feedback: 'Email is not a secure identity check — the account itself may be compromised. Follow the documented recovery process.',
          },
        ],
        conceptSlug: 'incident-response',
        takeaway:
          'Recovery paths stay within policy under pressure: verified identity, expiring access, approval, documentation and escalation.',
      },
    ],
    debrief: [
      {
        heading: 'The attack pattern',
        body: 'MFA fatigue (repeated push prompts) is followed by a helpdesk call that asks to remove the second factor. Both are attempts to complete a sign-in with a password the attacker already has.',
      },
      {
        heading: 'Controls that hold',
        body: 'Independent identity verification, never disabling MFA, one-time recovery passes with an expiry and approval, and logging every change in the ticket.',
      },
      {
        heading: 'Documentation that helps',
        body: 'Record the prompt burst timestamps, the caller’s claimed identity, the verification performed and any account changes. Escalate as a possible compromise, not a support ticket.',
      },
    ],
  },
]

export function getScenario(slug: string) {
  return SCENARIOS.find((scenario) => scenario.slug === slug) ?? null
}
