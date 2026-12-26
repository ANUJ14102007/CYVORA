const SECRET_PATTERNS: { label: string; pattern: RegExp }[] = [
  { label: 'a private key', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { label: 'an API key or token', pattern: /\b(?:sk|pk|rk|ghp|gho|ghs|github_pat|xox[baprs]|AKIA)[_-]?[A-Za-z0-9]{10,}\b/ },
  { label: 'an authorization token', pattern: /\b(?:bearer|authorization\s*:)\s+[A-Za-z0-9._~+/=-]{16,}/i },
  { label: 'a password', pattern: /\b(?:password|passwd|pwd|passcode)\s*(?:is|was|:|=)\s*\S{6,}/i },
  { label: 'a one-time code', pattern: /\b(?:otp|one[- ]time (?:code|passcode)|verification code|2fa code|mfa code|security code)\s*(?:is|was|:|=)?\s*\d{6,8}\b/i },
  { label: 'a secret or access key', pattern: /\b(?:api[_ -]?key|secret[_ -]?key|access[_ -]?token|client[_ -]?secret|private[_ -]?key)\s*(?:is|was|:|=)\s*\S{10,}/i },
  { label: 'a recovery phrase', pattern: /\b(?:seed phrase|recovery phrase|mnemonic phrase)\b/i },
  { label: 'what looks like a long payment or identification number', pattern: /\b\d{13,19}\b/ },
]

export function detectSensitiveContent(text: string): string | null {
  for (const { label, pattern } of SECRET_PATTERNS) {
    if (pattern.test(text)) return label
  }
  return null
}

export function sensitiveBlockMessage(label: string) {
  return [
    `I have not sent that message to the AI model because it appears to contain ${label}.`,
    '',
    '### Please remove it and ask again',
    '- Delete the secret value, code, key or personal data from your message before sending.',
    '- I never need passwords, one-time codes, API keys or account numbers to explain a security concept.',
    '',
    '### If a credential may already have leaked',
    '1. Change that password or revoke the key from a device you trust.',
    '2. Sign out of active sessions and check MFA settings and recovery options.',
    '3. Tell your security team or service provider straight away — without sharing the value in chat.',
    '',
    '**Human review note.** The guard stopped this locally; nothing in your message was forwarded to an AI provider.',
  ].join('\n')
}
