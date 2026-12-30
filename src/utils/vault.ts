const utf = new TextEncoder()
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey(
    'raw',
    utf.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function seal(password: string, text: string) {
  if (password.length < 14 || text.length > 12000) throw Error('Invalid length')
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await derive(password, salt),
    utf.encode(text),
  )
  return JSON.stringify({
    version: 1,
    salt: [...salt],
    iv: [...iv],
    data: [...new Uint8Array(data)],
  })
}
export async function unseal(password: string, raw: string) {
  if (raw.length > 200000) throw Error('Invalid backup')
  const box = JSON.parse(raw)
  if (
    box.version !== 1 ||
    box.salt.length !== 16 ||
    box.iv.length !== 12 ||
    !Array.isArray(box.data) ||
    box.data.length > 48016
  )
    throw Error('Invalid backup')
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(box.iv) },
    await derive(password, new Uint8Array(box.salt)),
    new Uint8Array(box.data),
  )
  return new TextDecoder().decode(data)
}
