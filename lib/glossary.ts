export type GlossaryTerm = {
  slug: string
  term: string
  category: 'Threat' | 'Defense' | 'Process'
  short: string
  aliases: string[]
  what: string
  why: string
  safeSteps: string[]
  reviewNote: string
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    slug: 'phishing',
    term: 'Phishing',
    category: 'Threat',
    short: 'A deceptive message that pushes you to click, pay or share credentials.',
    aliases: ['phishing', 'phish', 'suspicious email', 'fake email', 'email scam'],
    what: 'Phishing is a social-engineering attack delivered by email, SMS or chat that impersonates someone you trust to trigger a quick action: opening an attachment, following a link, paying an invoice or sharing a password or one-time code.',
    why: 'Most intrusions still begin with a person being persuaded. Attackers rely on urgency, authority and routine rather than technical exploits.',
    safeSteps: [
      'Stop interacting with the message. Do not reply, open attachments or follow links.',
      'Report it using your organisation’s “report phishing” button or mailbox, then delete it.',
      'If you already entered credentials, change that password from a known-good device and report it immediately.',
      'Verify unusual payment or bank-detail changes through a phone number you already had, never from the message.',
    ],
    reviewNote: 'If you clicked or entered credentials, treat it as a potential incident and tell your security team now — speed matters more than certainty.',
  },
  {
    slug: 'business-email-compromise',
    term: 'Business email compromise (BEC)',
    category: 'Threat',
    short: 'Impersonation of executives or suppliers to redirect payments or data.',
    aliases: ['bec', 'business email compromise', 'wire fraud', 'invoice fraud', 'payroll redirect'],
    what: 'BEC is a targeted scam where an attacker impersonates a colleague, executive or supplier to cause a fraudulent payment, change of bank details, gift-card purchase or disclosure of sensitive information. It often uses look-alike domains or reply-to hijacking instead of malware.',
    why: 'Losses are large because the messages contain no malicious link or attachment and arrive through normal channels.',
    safeSteps: [
      'Confirm any payment or bank-detail change by calling a known number from your directory — never a number in the email.',
      'Require two-person approval for changes to payee details.',
      'Check the sender domain character by character and inspect the reply-to address.',
      'Report the message to your incident lead so others in finance can be warned.',
    ],
    reviewNote: 'If a payment was already sent, contact your bank and incident lead immediately; recall options shrink quickly.',
  },
  {
    slug: 'mfa-fatigue',
    term: 'MFA fatigue (push bombing)',
    category: 'Threat',
    short: 'Repeated MFA prompts used to annoy a user into approving a login.',
    aliases: ['mfa fatigue', 'push bombing', 'mfa spam', 'authenticator prompts', 'mfa reset'],
    what: 'After stealing a password, an attacker repeatedly sends multi-factor authentication prompts hoping the victim approves one to stop the noise. A related trick is calling the helpdesk and pretending to be a locked-out employee who “lost” their phone.',
    why: 'Many sign-in breaches involve a single human approval of a push notification or an attacker-generated temporary access pass.',
    safeSteps: [
      'Deny unexpected prompts and change your password from a device you trust.',
      'Report the prompts to your security team — do not approve one to make them stop.',
      'Never disable MFA for a caller. If someone needs help, verify identity through a known channel and use a time-limited, single-use recovery method with approval.',
      'Use number matching or phishing-resistant sign-in where available.',
    ],
    reviewNote: 'An approved prompt means an attacker may already have your password: treat it as an account compromise, not an annoyance.',
  },
  {
    slug: 'ransomware',
    term: 'Ransomware',
    category: 'Threat',
    short: 'Malware that encrypts or steals files and demands payment.',
    aliases: ['ransomware', 'locked files', 'encrypted files', 'ransom note', 'extortion'],
    what: 'Ransomware is malicious software that blocks access to files or systems and demands payment. Modern attacks often steal data first and threaten to publish it, so encryption may not be the first sign.',
    why: 'Containment and evidence preservation in the first hour strongly affect recovery cost. Paying does not guarantee decryption and can mark victims for repeat targeting.',
    safeSteps: [
      'Isolate affected devices from the network (disable Wi-Fi, unplug Ethernet) without shutting them down, so memory and logs survive.',
      'Do not reboot, reimage or delete files while collecting initial evidence.',
      'Notify your incident lead and use out-of-band communication — the attacker may monitor email.',
      'Do not contact the attacker or pay. Recovery decisions belong to leadership, legal and specialists.',
    ],
    reviewNote: 'A suspected ransomware event is a crisis: escalate to trained responders immediately. This workspace is for documentation, not active response.',
  },
  {
    slug: 'credential-stuffing',
    term: 'Credential stuffing',
    category: 'Threat',
    short: 'Trying leaked username/password pairs against other sign-in pages.',
    aliases: ['credential stuffing', 'password reuse', 'leaked passwords', 'password spray'],
    what: 'Attackers take username and password pairs leaked from one service and try them against other sites, betting that people reuse the same password.',
    why: 'It looks like normal login traffic and succeeds whenever a reused password is still valid and MFA is absent.',
    safeSteps: [
      'Use a password manager so every account has a unique password.',
      'Turn on MFA wherever it is offered; prefer authenticator apps or passkeys over SMS.',
      'Check whether your email appears in breaches and change password there and anywhere you reused it.',
      'Watch for unusual sign-in alerts and verify the location and device listed.',
    ],
    reviewNote: 'If you notice a sign-in you do not recognise, change the password first, then review recovery email and phone settings.',
  },
  {
    slug: 'two-factor',
    term: 'Two-factor authentication (2FA)',
    category: 'Defense',
    short: 'A second proof of identity beyond a password.',
    aliases: ['two factor', '2fa', 'mfa', 'multi-factor', 'passkey'],
    what: 'Two-factor authentication asks for something you know (password) plus something you have (an app code, security key or passkey) or are (fingerprint or face).',
    why: 'It stops most account takeover even when a password is leaked, though push approvals can be phished or fatigued.',
    safeSteps: [
      'Enable MFA on email, banking, cloud and social accounts — email is the recovery key to everything else.',
      'Prefer passkeys or hardware security keys when offered.',
      'Never share a one-time code with anyone, including “IT support”.',
    ],
    reviewNote: 'Legitimate support staff will never ask you to read out an authentication code.',
  },
  {
    slug: 'social-engineering',
    term: 'Social engineering',
    category: 'Threat',
    short: 'Manipulating people rather than exploiting software.',
    aliases: ['social engineering', 'vishing', 'phone scam', 'impersonation', 'pretexting', 'helpdesk scam'],
    what: 'Social engineering is any attempt to manipulate a person into a harmful action — approving an MFA prompt, resetting credentials, paying an invoice or revealing information — by exploiting trust, urgency or authority.',
    why: 'It bypasses technical controls by targeting the human side of a process.',
    safeSteps: [
      'Slow down. Urgency and secrecy are the main tools of social engineering.',
      'Verify the request through a separate channel you already know.',
      'When in doubt, say no and escalate to your security or compliance team.',
      'Document what was asked and by whom so others can recognise the pattern.',
    ],
    reviewNote: 'If you gave information or access to a social engineer, report it immediately — containment is easier before the next attempt.',
  },
  {
    slug: 'zero-day',
    term: 'Zero-day vulnerability',
    category: 'Threat',
    short: 'A software flaw exploited before a fix exists.',
    aliases: ['zero-day', '0day', 'unpatched', 'n-day'],
    what: 'A zero-day is a vulnerability unknown to the vendor or without an available patch when attackers begin using it. After a patch exists, exploitation of the flaw is sometimes called an “n-day”.',
    why: 'Defenders cannot simply patch a true zero-day; they rely on mitigations, segmentation and detection until a fix ships.',
    safeSteps: [
      'Follow the vendor advisory and apply the recommended mitigations (feature disablement, configuration changes).',
      'Apply the patch as soon as it is available, after a quick compatibility check.',
      'Watch trusted sources such as CISA for updates.',
      'Reduce exposure: remove internet-facing services you do not need.',
    ],
    reviewNote: 'Mitigations lower risk; they are not a permanent fix. Schedule the full patch once released.',
  },
  {
    slug: 'kev-catalog',
    term: 'CISA KEV catalog',
    category: 'Defense',
    short: 'US government list of vulnerabilities exploited in the wild.',
    aliases: ['kev', 'kev catalog', 'known exploited vulnerabilities', 'cisa kev', 'advisory feed'],
    what: 'The Known Exploited Vulnerabilities (KEV) catalog lists vulnerabilities that CISA has confirmed are actively exploited in the real world. Each entry includes the vendor, product, a short description, a required action and a remediation due date for US federal agencies.',
    why: 'It is a practical prioritisation list: anything on KEV deserves attention before unknown-severity CVEs of the same age.',
    safeSteps: [
      'Filter the catalog by the vendors and products your organisation actually uses.',
      'Apply vendor updates or mitigations for matching entries.',
      'Track remediation in your workspace incident record with dates and evidence.',
      'Re-check the feed regularly; entries are added as new exploitation is confirmed.',
    ],
    reviewNote: 'KEV covers confirmed exploitation only — absence from the catalog does not mean a flaw is safe.',
  },
  {
    slug: 'cve',
    term: 'CVE identifier',
    category: 'Defense',
    short: 'A public ID format for a specific vulnerability.',
    aliases: ['cve', 'cve id', 'vulnerability id'],
    what: 'CVE (Common Vulnerabilities and Exposures) identifiers such as CVE-2026-14837 uniquely name a publicly disclosed vulnerability so advisories, patches and tools can refer to the same flaw.',
    why: 'Vendor advisories and intelligence feeds use CVE IDs as their common key, which makes looking up exploits, patches and affected versions straightforward.',
    safeSteps: [
      'Use the CVE ID to find the vendor advisory and the patched version.',
      'Check whether the affected product and version are present in your environment.',
      'Record the CVE ID in your incident notes so evidence stays traceable.',
    ],
    reviewNote: 'A CVE entry describes a flaw; whether it matters to you depends on your exposure and available mitigations.',
  },
  {
    slug: 'patch-management',
    term: 'Patch management',
    category: 'Process',
    short: 'Finding, testing and installing updates on a schedule.',
    aliases: ['patch', 'patching', 'updates', 'patch management', 'remediation'],
    what: 'Patch management is the routine of inventorying software, prioritising missing updates, testing critical ones and deploying them.',
    why: 'Most exploited vulnerabilities had a fix available for weeks or months. A simple, repeatable patch cadence removes most easy opportunities.',
    safeSteps: [
      'Keep an inventory of software, versions and owners.',
      'Prioritise patches for internet-facing systems and anything listed in KEV or linked to ransomware.',
      'Use the vendor’s supported update path and restart where required.',
      'Verify the update installed and record the date.',
    ],
    reviewNote: 'Emergency updates sometimes need a fast track. Agree in advance who can approve out-of-cycle patches.',
  },
  {
    slug: 'incident-response',
    term: 'Incident response lifecycle',
    category: 'Process',
    short: 'Prepare, identify, contain, recover and learn.',
    aliases: ['incident response', 'incident', 'containment', 'triage', 'playbook', 'report'],
    what: 'Incident response is the organised process for handling security events: preparing in advance, identifying what happened, containing the damage, recovering systems, and learning from the event.',
    why: 'A documented lifecycle keeps decisions calm and evidence intact, and produces reports leadership and regulators can rely on.',
    safeSteps: [
      'Record facts as they are observed, with time and source, separately from guesses.',
      'Contain first where feasible (isolate, disable, block) while preserving evidence.',
      'Assign an owner and update the workspace record as you learn more.',
      'Afterwards, write a short report: what happened, impact, actions and follow-ups.',
    ],
    reviewNote: 'This workspace helps you document and reason about incidents — it does not contain, monitor or remediate devices.',
  },
  {
    slug: 'edr',
    term: 'Endpoint detection and response (EDR)',
    category: 'Defense',
    short: 'Software on laptops and servers that records activity and spots attacks.',
    aliases: ['edr', 'endpoint', 'antivirus', 'xdr', 'agent alert'],
    what: 'EDR tools run on endpoints and servers, recording process launches, network connections and file activity so analysts can investigate suspicious behaviour, and often can isolate a machine.',
    why: 'Telemetry turns a vague suspicion into a timeline: which program ran, as which user, and what it touched.',
    safeSteps: [
      'If your EDR flags a device, follow the alert’s guidance and let an analyst isolate the device rather than shutting it down.',
      'Preserve the alert details (hostname, time, process) in your incident record.',
      'Avoid deleting the endpoint agent or “cleaning” files yourself.',
    ],
    reviewNote: 'False positives are normal. EDR alerts need correlation with other evidence, not panic.',
  },
  {
    slug: 'vpn-edge',
    term: 'Internet-facing appliances and VPNs',
    category: 'Defense',
    short: 'Edge devices exposed to the internet are frequent targets.',
    aliases: ['vpn', 'firewall', 'edge device', 'gateway', 'appliance', 'remote access'],
    what: 'VPNs, firewalls, email gateways and remote-access appliances sit directly on the internet. Attackers scan for them constantly and exploit unpatched or misconfigured appliances to enter a network.',
    why: 'Compromise of an edge device gives an attacker a quiet foothold with access to internal systems and is a common first step in ransomware incidents.',
    safeSteps: [
      'Keep edge devices up to date; enable automatic updates where supported.',
      'Disable unused management interfaces and require MFA for remote access.',
      'Review logs for unexpected logins, especially from unusual locations or at unusual times.',
      'If compromise is suspected, contact the vendor and your incident lead rather than rebooting immediately.',
    ],
    reviewNote: 'Edge device incidents often require vendor-supported forensics. Preserve logs before any restart or reset.',
  },
]

export function findGlossaryTerm(slug: string) {
  return GLOSSARY.find((term) => term.slug === slug) ?? null
}

export function matchGlossary(question: string, limit = 2): GlossaryTerm[] {
  const haystack = question.toLowerCase()
  const scored = GLOSSARY.map((term) => {
    let score = 0
    const needles = [term.term.toLowerCase(), ...term.aliases]
    for (const needle of needles) {
      if (haystack.includes(needle)) {
        score += needle.length
      } else if (needle.includes(' ') === false && needle.length >= 3) {
        const stem = needle.replace(/^(phishing|patch|ransomware)/, '$1').slice(0, Math.max(4, needle.length - 2))
        if (haystack.includes(stem)) score += Math.max(0, stem.length - 2)
      }
    }
    return { term, score }
  }).filter((entry) => entry.score > 0)

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.term)
}
