import { icon } from './icons.js'

// All user input stays in this origin. Dynamic strings go into text nodes only.
const tools = {
  verify: ['globe', 'Verify', 'Check a link or message', 'Look for clues before you trust a sender. This review reads the text locally and never visits a destination.'],
  guard: ['fingerprint', 'Guard', 'Inspect a file', 'Compare file signatures and fingerprints without uploading or running files. These checks cannot detect every threat.'],
  shield: ['shield', 'Shield', 'Plan your security checkup', 'Pick a goal and mark each action you’ve completed. The checklist tracks your answers without scanning your accounts or devices.'],
  vault: ['lock', 'Vault', 'Keep a private note', 'Generate a fresh password or encrypt a note in this browser. Never enter an existing account password, recovery code or private key.']
}
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
const clean = str => str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u061C\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu, '�')
const MiB = 1024 * 1024
const secretAlphabet = ['abcdefghijkmnopqrstuvwxyz','ABCDEFGHJKLMNPQRSTUVWXYZ','23456789']
function element(tag, text, cls = '') {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (cls) node.className = 'cvp-' + cls
  return node
}
function findings(parent, items) {
  const list = element('ul', undefined, 'findings')
  items.forEach(item => list.append(element('li', item)))
  parent.append(list)
}

function reviewURL(input) {
  const value = input.trim()
  if (!/^https?:\/\/[^/?#\s]/i.test(value) || value.length > 4096 || /[\s\\]/u.test(value) || clean(value) !== value)
    throw new Error('Enter one complete http:// or https:// address without spaces or hidden characters.')
  let url
  try { url = new URL(value) } catch { throw new Error('This address could not be read. Check the spelling and port number.') }
  const host = url.hostname
  const rawHost = value.slice(value.indexOf('//') + 2).split(/[/?#]/)[0]
  const clues = []
  if (rawHost.includes('@')) clues.push('The text before @ can imitate a familiar site. Only the host shown above identifies the destination.')
  if (url.protocol === 'http:') clues.push('HTTP can expose traffic. Use the service’s official app or HTTPS site before sharing anything.')
  if (host.includes('xn--') || /[^\x00-\x7F]/.test(rawHost)) clues.push('This internationalized address may use look-alike characters. Check the exact spelling against the official domain.')
  if (rawHost.includes('%')) clues.push('The address contains encoded characters in its host or sign-in details. Check the normalized host carefully.')
  if (url.port) clues.push('A custom port is present. Verify it with the site operator.')
  if (/^\d+\.\d+\.\d+\.\d+$|^\[/.test(host)) clues.push('This is a numeric network address. Establish who operates it before trusting it.')
  else if (host.split('.').length >= 4) clues.push('This host has several labels. A familiar brand at the start may belong to a different site.')
  if (/^(?:www\.)?(?:t\.co|tinyurl\.com|bit\.ly|is\.gd|shorturl\.at|ow\.ly|cutt\.ly|rebrand\.ly)\.?$/i.test(host)) clues.push('A short link can conceal the final destination. Ask the sender for the full official address.')
  if (url.search || url.hash) clues.push('Extra data follows the path. It can include tracking information, private codes or another destination.')
  if (!clues.length) clues.push('No common structural warning signs stood out. A deceptive site can still use an ordinary address.')
  return { host, summary: [url.protocol === 'https:' ? 'HTTPS' : 'HTTP', 'Port ' + (url.port || (url.protocol === 'https:' ? '443' : '80')), url.search ? 'Has query' : 'No query'].join(' · '), clues }
}
const messagePatterns = [
  [/\b(urgent|immediately|act now|expires?|minutes?|suspended|blocked|jaldi|abhi)\b|तुरंत|अभी|बंद कर/iu, 'Time pressure can make verification harder. Pause before acting, even if the message gives a deadline.'],
  [/\b(otp|verification code|pin|password|one[- ]time|recovery code|passcode|cvv)\b|पासवर्ड|ओटीपी|पिन/iu, 'Sign-in or payment details appear here. Never send a code, password or PIN in a reply.'],
  [/\b(refund|transfer|payment|pay|fee|bank|gift card|upi|inr|rupees?|prize|winner|paise)\b|₹|पैसे|भुगतान|इनाम/iu, 'Money or a reward is mentioned. Call a known number to verify the request before making a payment.'],
  [/\b(install|attachment|download|screen share|remote access|apk|macro)\b|डाउनलोड|इंस्टॉल/iu, 'An attachment or software request deserves a separate check. Use a trusted app store or official publisher.'],
  [/https?:\/\/|www\.|\b(click|link|qr code)\b|लिंक|क्लिक/iu, 'Links and QR codes can lead away from a trusted service. Check the address separately.'],
  [/\b(secret|keep quiet|confidential|don.t tell)\b|मत बताना/iu, 'Unexpected secrecy can isolate you. Get a second opinion from someone you trust.']
]
function reviewMessage(str) {
  const results = messagePatterns.filter(([pattern]) => pattern.test(str)).map(([, tip]) => tip)
  if (clean(str) !== str) results.push('Hidden text controls may change the reading order. Verify the sender independently.')
  if (!results.length) results.push('No listed keywords matched. These basic rules can miss scams and cannot confirm the sender’s identity.')
  return results
}
// Bound pixel dimensions before asking the image decoder to allocate a bitmap.
function qrDimensionsOK(data) {
  const view = new DataView(data)
  const kind = signature(new Uint8Array(data, 0, Math.min(data.byteLength, 8)))?.[0]
  const fits = (w, h) => w > 0 && h > 0 && Math.max(w,h) <= 6000 && w * h <= 16000000
  if (kind === 'PNG') return data.byteLength >= 24 && view.getUint32(12) === 0x49484452 && fits(view.getUint32(16), view.getUint32(20))
  if (kind !== 'JPEG') return false
  let i = 2
  while (i + 9 <= data.byteLength) {
    if (view.getUint8(i++) !== 0xff) return false
    const marker = view.getUint8(i++)
    if (marker === 0xff) { i--; continue }
    const length = view.getUint16(i)
    if (length < 2 || i + length > data.byteLength) return false
    if ([0xc0,0xc1,0xc2].includes(marker)) return length >= 7 && fits(view.getUint16(i+5),view.getUint16(i+3))
    i += length
  }
  return false
}
function buildVerify(root) {
  root.innerHTML = `
    <div class="cvp-grid">
      <form class="cvp-card" autocomplete="off">
        <label for="cvp-link">Website address</label>
        <input id="cvp-link" type="text" maxlength="4096" spellcheck="false" autocapitalize="off" inputmode="url" placeholder="https://example.org" dir="ltr">
        <div class="cvp-actions"><button class="cvp-go">Examine link</button><button type="button" data-sample>Try an example</button></div>
        <details><summary>Read a QR image</summary>
          <div data-qr></div>
        </details>
        <hr>
        <label for="cvp-message">Message excerpt</label>
        <p>Remove private details first. Keyword rules cover English and some Hindi phrases.</p>
        <textarea id="cvp-message" rows="4" maxlength="5000" spellcheck="false" placeholder="Paste a short message without any codes or personal details"></textarea>
        <div class="cvp-actions"><button type="button" class="cvp-go" data-check>Review text</button><button type="reset">Clear both</button></div>
      </form>
      <div class="cvp-card cvp-tint">
        <div role="status" aria-atomic="true"></div>
        <hr>
        <b>How to verify the source</b>
        <p>Find the official address in a trusted bookmark or a statement you already have. Compare every dot and letter. HTTPS protects the connection, but anyone can register a look-alike domain.</p>
        <p>For a document, confirm the publisher and digital signature with a trusted reader. Compare a separately published SHA-256 fingerprint in <a href="#guard">Guard</a>.</p>
        <a href="https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams" target="_blank" rel="noopener noreferrer">FTC phishing guide ↗</a>
      </div>
    </div>`
  const $ = s => root.querySelector(s)
  const result = $('[role=status]'), link = $('#cvp-link'), message = $('#cvp-message')
  let version = 0
  function reset() {
    version++
    result.replaceChildren(element('span', 'Local review', 'caption'), element('h4', 'What does the address really say?'), element('p', 'Run the example to separate the destination from the words around it. The host is shown exactly as the browser reads it.'))
  }
  function inspect() {
    version++
    try {
      const { host, summary, clues } = reviewURL(link.value)
      result.replaceChildren(element('span', 'Destination host', 'caption'), element('h4', host), element('p', summary, 'mono'))
      findings(result, clues)
      result.append(element('p', 'Redirects, reputation and ownership were not checked.'))
    } catch (error) { result.textContent = error.message }
  }
  $('form').onsubmit = event => { event.preventDefault(); inspect() }
  $('form').onreset = reset
  link.oninput = message.oninput = reset
  $('[data-sample]').onclick = () => { link.value = 'https://school.example@rewards.example.org/offer?ref=mail'; inspect() }
  $('[data-check]').onclick = () => {
    version++
    if (!message.value.trim()) { result.textContent = 'Enter a message excerpt to review.'; return }
    result.replaceChildren(element('span', 'Message review', 'caption'), element('h4', 'What to double-check'))
    findings(result, reviewMessage(message.value))
    result.append(element('p', 'These are keyword matches. Legitimate messages may also use these words.'))
  }
  const qr = $('[data-qr]')
  qr.textContent = 'QR decoding is unavailable in this browser. Paste the address above if your camera shows a preview.'
  if (window.BarcodeDetector && window.createImageBitmap) {
    BarcodeDetector.getSupportedFormats().then(formats => {
      if (!formats.includes('qr_code')) return
      qr.innerHTML = '<label for="cvp-qr">PNG or JPEG · up to 4 MiB, 16 megapixels</label><input id="cvp-qr" type="file" accept="image/jpeg,image/png">'
      $('#cvp-qr').onchange = async event => {
        const file = event.target.files[0], ticket = ++version
        event.target.value = ''
        if (!file) return
        if (file.size > 4 * MiB || !['image/png','image/jpeg'].includes(file.type)) { result.textContent = 'Select a JPEG or PNG up to 4 MiB.'; return }
        let bitmap
        link.value = ''
        result.textContent = 'Reading image on this device…'
        try {
          const valid = qrDimensionsOK(await file.arrayBuffer())
          if (version !== ticket) return
          if (!valid) { result.textContent = 'Choose a valid PNG or JPEG up to 16 megapixels with neither side above 6000 pixels.'; return }
          bitmap = await createImageBitmap(file)
          if (version !== ticket) return
          const codes = await new BarcodeDetector({formats:['qr_code']}).detect(bitmap)
          if (version !== ticket) return
          if (codes.length !== 1 || !/^https?:\/\//i.test(codes[0].rawValue) || codes[0].rawValue.length > 4096) { result.textContent = 'Choose an image with one HTTP or HTTPS QR code.'; return }
          link.value = codes[0].rawValue
          inspect()
        } catch { if (version === ticket) result.textContent = 'Unable to read this QR image. Try a clearer image or paste the address.' }
        finally { bitmap?.close() }
      }
    }).catch(() => {})
  }
  reset()
  return () => $('form').reset()
}

const signatures = [
  ['PNG', 'png', '89504e470d0a1a0a'], ['JPEG', 'jpg jpeg jpe', 'ffd8ff'], ['GIF', 'gif', '47494638'],
  ['PDF', 'pdf', '255044462d'], ['ZIP container', 'zip docx pptx xlsx odt ods odp epub jar apk docm xlsm pptm', '504b0304'],
  ['Empty ZIP', 'zip', '504b0506'], ['Gzip', 'gz tgz', '1f8b08'], ['7-Zip', '7z', '377abcaf271c'],
  ['Windows executable header', 'exe dll sys scr', '4d5a'], ['ELF header', 'elf so', '7f454c46'],
  ['Office binary container', 'doc xls ppt msg', 'd0cf11e0a1b11ae1']
]
function signature(bytes) {
  const header = hex(bytes.subarray(0, 12))
  if (header.startsWith('52494646') && header.slice(16) === '57454250') return ['WebP', 'webp']
  return signatures.find(([, , prefix]) => header.startsWith(prefix))
}
async function examine(file) {
  const name = clean(file.name)
  const ext = name.includes('.') ? name.split('.').pop().toLowerCase().trim() : ''
  const bytes = new Uint8Array(await file.arrayBuffer())
  const sig = signature(bytes)
  const alerts = []
  if (!file.size) alerts.push('The file is empty.')
  if (name !== file.name || /\s+$/.test(name)) alerts.push('The name includes hidden controls or trailing spaces. Check the actual extension.')
  if (!ext) alerts.push('There is no clear filename extension.')
  if (/\.(pdf|jpe?g|png|gif|docx?|xlsx?|txt|zip)\.[^.]+$/i.test(name)) alerts.push('Two extensions appear at the end. Check which program will handle the final one.')
  if (/^(exe|scr|dll|cmd|bat|com|vbs|ps1|js|msi|sh|jar|apk|app|dmg|xlsm|docm|pptm|lnk|hta)$/.test(ext) ||
    ['Windows executable header','ELF header'].includes(sig?.[0])) alerts.push('This file type can run code or contain macros. Confirm the publisher before using it.')
  if (sig && !sig[1].split(' ').includes(ext)) alerts.push('The header differs from the filename extension. The file may be renamed or damaged.')
  if (!sig && signatures.some(([, exts]) => exts.split(' ').includes(ext))) alerts.push('No expected header was recognized. Check the download with the publisher.')
  if (sig?.[0].includes('ZIP')) alerts.push('Only the outer container was checked. Files inside are unexamined.')
  let preview = ''
  if (!sig && /^(txt|csv|log|md|json)$/.test(ext)) {
    try {
      const sample = new TextDecoder('utf-8', {fatal:true}).decode(bytes.subarray(0,4096), {stream:bytes.length>4096})
      if (sample.includes('\0')) throw Error()
      preview = clean(sample).slice(0, 1200)
    } catch { alerts.push('The opening bytes do not look like plain UTF-8 text. Preview disabled.') }
  }
  const hash = hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))
  return {name, size:file.size, type:clean(file.type || 'unspecified'), detected:sig?.[0] || (preview?'UTF-8 text sample':'Unknown header'), alerts, preview, hash}
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = async ({ data }) => {
    try { self.postMessage(await examine(data)) } catch { self.postMessage(null) }
  }
}

function buildGuard(root) {
  root.innerHTML = `
    <div class="cvp-grid">
      <div class="cvp-card">
        <label class="cvp-drop" for="cvp-files">
          ${icon('fingerprint')}<strong>Drop files or browse</strong>
          <span>Up to 8 files · 16 MiB each · 40 MiB total</span>
          <input id="cvp-files" type="file" multiple>
        </label>
        <div class="cvp-actions"><button data-stop hidden>Cancel</button><button data-clear>Clear</button><button data-export disabled>Export summary</button></div>
        <p>Export includes file sizes, detected types, warnings and fingerprints. Names and previews stay out of the report. A fingerprint can still identify a known file.</p>
      </div>
      <div class="cvp-card cvp-tint">
        <label for="cvp-match">Expected SHA-256 <small>· optional</small></label>
        <input id="cvp-match" type="text" autocomplete="off" maxlength="128" spellcheck="false" placeholder="64 hex characters">
        <p>Use a checksum from a trusted source. A matching hash supports file integrity. It cannot prove that the file is safe.</p>
        <hr>
        <b>Before sharing a document</b>
        <p>Review author details, comments, revision history and location tags in the original app. This tool checks file headers and does not remove metadata.</p>
      </div>
    </div>
    <p role="status"></p><div class="cvp-results"></div>`
  const $ = s => root.querySelector(s)
  const pick = $('#cvp-files'), drop = $('.cvp-drop'), result = $('.cvp-results'), status = $('[role=status]')
  const stop = $('[data-stop]'), save = $('[data-export]'), expected = $('#cvp-match')
  let run = 0, data = [], worker = null
  function reset(text = '') {
    ++run
    worker?.terminate()
    worker = null
    data = []
    result.replaceChildren()
    status.textContent = text
    stop.hidden = true
    pick.value = ''
    save.disabled = true
  }
  function compare() {
    const input = expected.value.trim().toLowerCase()
    result.querySelectorAll('[data-match]').forEach((el, index) => {
      el.textContent = !input ? '' : !/^[0-9a-f]{64}$/.test(input) ? 'Expected hash needs 64 hex characters.' : input === data[index].hash ? 'Matches the supplied fingerprint' : 'Different from the supplied fingerprint'
    })
  }
  function show(item) {
    const card = element('div', undefined, 'card')
    const same = data.findIndex(x => x.hash === item.hash)
    card.append(element('h4', (data.length + 1) + '. ' + item.name), element('p', item.size.toLocaleString() + ' bytes · Reported type ' + item.type + ' · ' + item.detected))
    if (same >= 0) card.append(element('b', 'Same SHA-256 as file ' + (same + 1)))
    data.push(item)
    card.append(element('span', 'SHA-256', 'caption'), element('code', item.hash))
    const match = element('p', '', 'match')
    match.dataset.match = ''
    card.append(match)
    if (item.alerts.length) findings(card, item.alerts)
    if (item.preview) {
      const details = document.createElement('details')
      details.append(element('summary', 'Show local text excerpt'), element('pre', item.preview))
      card.append(details)
    }
    result.append(card)
    compare()
  }
  function analyze(files) {
    reset()
    if (!files.length) return
    if (files.length > 8 || files.some(file => file.size > 16 * MiB) || files.reduce((sum,file) => sum + file.size,0) > 40 * MiB) { status.textContent = 'Select at most 8 files, each up to 16 MiB and 40 MiB total.'; return }
    if (!window.crypto?.subtle) { status.textContent = 'File hashing requires HTTPS and Web Crypto.'; return }
    const ticket = run
    stop.hidden = false
    let index = 0, failed = 0
    function next() {
      if (ticket !== run) return
      if (index === files.length) {
        worker?.terminate()
        worker = null
        stop.hidden = true
        save.disabled = !data.length
        status.textContent = data.length + ' of ' + files.length + ' files reviewed on this device.' + (failed ? ' Unreadable files were skipped.' : '')
        return
      }
      status.textContent = 'Reading file ' + (index+1) + ' of ' + files.length + ' on this device…'
      if (worker) {
        try { worker.postMessage(files[index]); return } catch { fallback(); return }
      }
      examine(files[index]).then(done, () => done(null))
    }
    function fallback() {
      if (run !== ticket) return
      worker?.terminate()
      worker = null
      next()
    }
    function done(item) {
      if (run !== ticket) return
      if (item) show(item)
      else failed++
      index++
      next()
    }
    try {
      worker = new Worker(new URL('./protect.js', import.meta.url), {type:'module'})
      worker.onmessage = event => done(event.data)
      worker.onerror = event => { event.preventDefault(); fallback() }
      worker.onmessageerror = fallback
    } catch { worker = null }
    next()
  }
  expected.oninput = compare
  pick.onchange = () => analyze(Array.from(pick.files))
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('cvp-hover') }
  drop.ondragleave = () => drop.classList.remove('cvp-hover')
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('cvp-hover'); analyze(Array.from(e.dataTransfer.files)) }
  stop.onclick = () => reset('Review canceled. Results cleared.')
  save.onclick = () => {
    const files = data.map(({size, detected, alerts, hash}, i) => ({number:i+1, bytes:size, detected, alerts, sha256:hash}))
    const file = new Blob([JSON.stringify({reviewed:new Date().toISOString(),scope:'Local metadata and integrity checks only', files}, null, 2)], {type:'application/json'})
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = 'cyvora-integrity.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  const clear = () => { reset(); expected.value = '' }
  $('[data-clear]').onclick = clear
  return clear
}

const protectionPlan = [
  ['Accounts', [
    ['Protect primary email first', 'Set a unique password with a password manager. Replace any reused passwords on other accounts too.'],
    ['Add a second factor', 'Use a passkey or security key if supported. Otherwise enable an authenticator app or the strongest option available. Reject unexpected prompts.'],
    ['Check recovery options', 'Confirm the recovery address and remove old numbers. Store backup codes offline, away from your main device.'],
    ['Review signed-in devices', 'Sign out sessions you do not recognize and review connected apps. If suspicious, change your password from a trusted device.']
  ]],
  ['Devices', [
    ['Enable automatic updates', 'Check operating system, browser and app updates. Restart when a security update requires it.'],
    ['Lock and encrypt devices', 'Set a screen lock and turn on device encryption. Keep the recovery key somewhere separate and safe.'],
    ['Test a backup', 'Back up irreplaceable files to a separate location. Restore one file to verify the copy works.'],
    ['Remove old software', 'Review installed programs and browser extensions. Remove items you no longer use and check remaining permissions.']
  ]],
  ['Privacy', [
    ['Limit app access', 'Allow location, microphone and camera access only while using apps that need them.'],
    ['Review public visibility', 'Use a public profile preview to check what strangers can see. Remove unneeded contact details and location tags.'],
    ['Reduce sharing permissions', 'Review public links to cloud folders. Replace open links with named view-only access where possible.'],
    ['Set up safer browsing', 'Keep browser phishing protections on. Bookmark important sites and use those bookmarks for sign-in.']
  ]]
]
function buildShield(root) {
  const key = 'cyvora.shield.v1'
  const items = protectionPlan.flatMap(([, checks]) => checks)
  let saved
  try { saved = localStorage.getItem(key) } catch {}
  const remember = typeof saved === 'string' && /^[01]{12}$/.test(saved)
  if (!remember) saved = ''
  let index = 0
  root.innerHTML = `
    <div class="cvp-grid">
      <div class="cvp-stack">
        ${protectionPlan.map(([group, checks]) => `<fieldset class="cvp-card"><legend>${group}</legend>
          ${checks.map(([title]) => `<label class="cvp-option"><input type="checkbox" ${saved[index++]==='1' ? 'checked':''}>${title}</label>`).join('')}
        </fieldset>`).join('')}
      </div>
      <div class="cvp-card cvp-tint">
        <div class="cvp-meter"><strong></strong><progress max="${items.length}" aria-label="Checklist completion"></progress></div>
        <label for="cvp-goal">My next goal</label>
        <select id="cvp-goal"></select>
        <p role="status"></p>
        <hr>
        <label class="cvp-option"><input type="checkbox" data-remember ${remember?'checked':''}>Remember checks on this browser</label>
        <p data-note>Only checkbox states are saved. Clear this option to remove them.</p>
        <div class="cvp-actions"><button data-reset>Reset checklist</button></div>
        <hr>
        <details><summary>Can I use a passkey?</summary>
          <p>Check whether the service lists “Passkeys” in its security settings. Use an updated browser and device with screen lock. Confirm where the passkey will sync and set up a recovery method first.</p>
          <a href="https://fidoalliance.org/passkeys/" target="_blank" rel="noopener noreferrer">FIDO passkey guide ↗</a>
        </details>
      </div>
    </div>`
  const checks = [...root.querySelectorAll('fieldset input')]
  const $ = s => root.querySelector(s)
  const goal = $('select'), store = $('[data-remember]')
  function tip() {
    $('[role=status]').textContent = goal.disabled ? 'All checklist items marked. Revisit this list after a new device, account change or recovery event.' : items[Number(goal.value)][1]
  }
  function refresh(persist) {
    const previous = goal.value
    const done = checks.filter(box => box.checked).length
    $('progress').value = done
    $('.cvp-meter strong').textContent = done + ' of ' + checks.length + ' actions complete'
    goal.replaceChildren()
    checks.forEach((box, i) => {
      if (!box.checked) goal.append(new Option(items[i][0],String(i)))
    })
    goal.disabled = done === checks.length
    if (goal.disabled) goal.append(new Option('Checklist complete', ''))
    else if (previous && !checks[Number(previous)].checked) goal.value = previous
    tip()
    if (persist) {
      try {
        if (store.checked) localStorage.setItem(key, checks.map(box => Number(box.checked)).join(''))
        else localStorage.removeItem(key)
        $('[data-note]').textContent = store.checked ? 'Checkmarks saved locally. Uncheck to remove them.' : 'Your progress stays in this tab only.'
      } catch {
        store.checked = false
        $('[data-note]').textContent = 'Storage is unavailable. If old checks remain, clear site data in your browser.'
      }
    }
  }
  checks.forEach(box => box.onchange = () => refresh(store.checked))
  goal.onchange = tip
  store.onchange = () => refresh(true)
  $('[data-reset]').onclick = () => { checks.forEach(box => box.checked = false); refresh(true) }
  refresh(false)
}

// Random bytes outside the largest complete alphabet interval are discarded.
function generatePassword(length, symbols) {
  if (!Number.isInteger(length) || length < 16 || length > 64) throw new RangeError()
  const sets = [...secretAlphabet]
  if (symbols) sets.push('!@#$%+-_?=')
  const chars = sets.join(''), limit = 256 - 256 % chars.length
  let result = ''
  for (;;) {
    for (const n of crypto.getRandomValues(new Uint8Array(128))) {
      if (n < limit) result += chars[n % chars.length]
      if (result.length === length) {
        if (sets.every(set => [...result].some(ch => set.includes(ch)))) return result
        result = ''
      }
    }
  }
}
const enc = new TextEncoder()
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const bytes = str => Uint8Array.from(atob(str), c => c.charCodeAt(0))
async function deriveKey(phrase, salt) {
  const raw = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', iterations:600000, salt}, raw, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt'])
}
async function seal(text, key, salt) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({name:'AES-GCM',iv}, key, enc.encode(text))
  return JSON.stringify({v:1, salt:b64(salt), iv:b64(iv), body:b64(cipher)})
}
async function open(blob, phrase) {
  if (blob.length > 24000) throw Error()
  const data = JSON.parse(blob)
  if (data.v !== 1) throw Error()
  const salt = bytes(data.salt), iv = bytes(data.iv)
  if (salt.length !== 16 || iv.length !== 12) throw Error()
  const key = await deriveKey(phrase, salt)
  const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv}, key, bytes(data.body))
  return {text:new TextDecoder().decode(plain), key, salt}
}
function buildVault(root) {
  root.innerHTML = `
    <div class="cvp-grid">
      <div class="cvp-card">
        <span class="cvp-caption">Password generator</span>
        <h4>One account, one password</h4>
        <p>Save new passwords directly in a trusted password manager. A copied password can remain in clipboard history.</p>
        <label for="cvp-length">Length <output for="cvp-length">24</output></label>
        <input id="cvp-length" type="range" min="16" max="64" value="24">
        <label class="cvp-option"><input type="checkbox" data-symbols checked>Include symbols</label>
        <div class="cvp-actions"><button class="cvp-go" data-generate>Generate</button><button data-copy disabled>${icon('copy')}Copy</button><button data-wipe disabled>Clear</button></div>
        <code data-password></code><p role="status" data-pwstatus></p>
      </div>
      <div class="cvp-card cvp-tint">
        <span class="cvp-caption">Encrypted note</span>
        <h4 data-title></h4>
        <p>One note in this browser only. Losing your passphrase or clearing site data means losing the note. Keep a separate backup of important information.</p>
        <div data-fields>
          <label data-phrase><span></span><input type="password" autocomplete="new-password" maxlength="256" spellcheck="false" autocapitalize="off"></label>
          <label data-confirm>Repeat the new passphrase<input type="password" autocomplete="new-password" maxlength="256"></label>
          <label data-entry>Private note<textarea rows="5" autocomplete="off" maxlength="4000" spellcheck="false"></textarea></label>
          <p data-warning>Save before changing modules or leaving this page. Unsaved edits will be lost.</p>
          <div class="cvp-actions"><button class="cvp-go" data-save></button><button data-lock>Lock</button><button data-delete>Delete note</button></div>
          <div class="cvp-actions" data-deleteconfirm hidden><button data-yes>Delete from browser</button><button data-no>Keep note</button></div>
        </div>
        <p role="status" data-vstatus></p>
        <details><summary>How the note is stored</summary><p>Web Crypto encrypts the note with AES-GCM. PBKDF2 derives a key from your separate passphrase. Only ciphertext, salt and IV are saved with the format version. Other scripts on this site could access an unlocked note. Use a trusted device. Deleting the local copy cannot erase backups or browser history.</p></details>
      </div>
    </div>`
  const $ = s => root.querySelector(s)
  const length = $('#cvp-length'), password = $('[data-password]'), copied = $('[data-pwstatus]'), symbols = $('[data-symbols]')
  function wipe() {
    password.textContent = copied.textContent = ''
    $('[data-copy]').disabled = $('[data-wipe]').disabled = true
  }
  length.oninput = () => { $('output').textContent = length.value; wipe() }
  symbols.onchange = wipe
  $('[data-generate]').onclick = () => {
    wipe()
    if (!window.isSecureContext || !window.crypto?.getRandomValues) { copied.textContent = 'Secure generation requires HTTPS and browser randomness.'; return }
    password.textContent = generatePassword(Number(length.value), symbols.checked)
    $('[data-copy]').disabled = $('[data-wipe]').disabled = false
    copied.textContent = 'Password ready. Clear it after saving.'
  }
  $('[data-copy]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(password.textContent)
      if (password.textContent) copied.textContent = 'Copied to your clipboard.'
    } catch { if (password.textContent) copied.textContent = 'Clipboard access unavailable. Select the text manually.' }
  }
  $('[data-wipe]').onclick = wipe
  const id = 'cyvora.note.v1', status = $('[data-vstatus]'), save = $('[data-save]'), note = $('textarea')
  const phrase = $('[data-phrase] input'), confirm = $('[data-confirm] input')
  let key = null, salt = null, current = null, version = 0
  function state() {
    const exists = current !== null, locked = exists && !key
    $('[data-title]').textContent = exists ? (locked ? 'Your note is locked' : 'Edit your note') : 'Create a private note'
    $('[data-phrase]').hidden = !!key
    $('[data-phrase] span').textContent = locked ? 'Note passphrase' : 'New note passphrase · 16+ characters'
    $('[data-confirm]').hidden = exists
    $('[data-entry]').hidden = $('[data-warning]').hidden = locked
    $('[data-lock]').hidden = locked
    $('[data-lock]').textContent = exists ? 'Lock' : 'Clear'
    $('[data-delete]').hidden = !exists
    $('[data-deleteconfirm]').hidden = true
    save.textContent = locked ? 'Unlock' : exists ? 'Save changes' : 'Encrypt & save'
    save.disabled = false
  }
  function lock(message = '') {
    ++version
    key = salt = null
    note.value = phrase.value = confirm.value = ''
    status.textContent = message
    try {
      if (!window.crypto?.subtle) throw Error()
      current = localStorage.getItem(id)
      $('[data-fields]').hidden = false
      state()
    } catch {
      $('[data-title]').textContent = 'Secure storage unavailable'
      $('[data-fields]').hidden = true
      status.textContent = 'Check HTTPS, Web Crypto and browser storage permissions.'
    }
  }
  save.onclick = async () => {
    const ticket = ++version
    const unlocking = current !== null && !key
    if (!unlocking && !note.value.trim()) { status.textContent = 'Write a note first.'; return }
    if (current === null && (phrase.value.trim().length < 16 || phrase.value !== confirm.value)) { status.textContent = 'Choose a fresh passphrase of at least 16 characters and repeat it exactly.'; return }
    if (unlocking && !phrase.value) { status.textContent = 'Enter your note passphrase.'; return }
    save.disabled = true
    status.textContent = unlocking ? 'Unlocking…' : 'Encrypting…'
    try {
      if (unlocking) {
        const opened = await open(current, phrase.value)
        if (ticket !== version) return
        note.value = opened.text
        key = opened.key
        salt = opened.salt
        phrase.value = ''
        state()
        status.textContent = 'Unlocked. Lock when finished.'
      } else {
        const content = note.value
        const freshSalt = salt ?? crypto.getRandomValues(new Uint8Array(16))
        const freshKey = key ?? await deriveKey(phrase.value, freshSalt)
        const encrypted = await seal(content, freshKey, freshSalt)
        if (ticket !== version) return
        if (localStorage.getItem(id) !== current) { status.textContent = 'The stored note changed in another tab. Copy unsaved edits privately and reload.'; return }
        if (content !== note.value) { status.textContent = 'Your note changed during encryption. Save again.'; return }
        localStorage.setItem(id, encrypted)
        lock('Encrypted and saved. Note locked.')
      }
    } catch {
      if (version === ticket) status.textContent = unlocking ? 'Unable to unlock. Check the passphrase and stored data.' : 'Could not save. Check your browser storage settings.'
    } finally { if (ticket === version) save.disabled = false }
  }
  $('[data-lock]').onclick = () => lock()
  $('[data-delete]').onclick = () => { $('[data-deleteconfirm]').hidden = false; $('[data-no]').focus() }
  $('[data-no]').onclick = () => { $('[data-deleteconfirm]').hidden = true; $('[data-delete]').focus() }
  $('[data-yes]').onclick = () => {
    try {
      if (localStorage.getItem(id) !== current) { status.textContent = 'The saved note has changed. Review the latest copy before deleting.'; return }
      localStorage.removeItem(id)
      lock('Local note deleted.')
    } catch { status.textContent = 'Unable to delete. Check your browser storage settings.' }
  }
  lock()
  return () => { wipe(); lock() }
}

export function mount(root) {
  const build = { verify:buildVerify, guard:buildGuard, shield:buildShield, vault:buildVault }
  root.innerHTML = `<div class="cvp">
    <div class="cvp-tabs" role="group" aria-label="Protection tools">
      ${Object.entries(tools).map(([id,[glyph,label]]) => `<a href="#${id}">${icon(glyph)}${label}</a>`).join('')}
    </div>
    <div class="cvp-intro"><h3></h3><p></p></div>
    <div class="cvp-body"></div>
  </div>`
  const host = root.querySelector('.cvp-body')
  const shield = document.createElement('div')
  let selected = '', close = null
  function select(id) {
    if (id === selected) return
    close?.()
    close = null
    selected = ''
    host.replaceChildren()
    if (!Object.hasOwn(tools, id)) return
    selected = id
    root.querySelectorAll('.cvp-tabs a').forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    })
    root.querySelector('.cvp-intro h3').textContent = tools[id][2]
    root.querySelector('.cvp-intro p').textContent = tools[id][3]
    if (id === 'shield') {
      host.append(shield)
      if (!shield.children.length) buildShield(shield)
    } else close = build[id](host)
  }
  window.addEventListener('cyvora:module', e => select(e.detail))
  window.addEventListener('pagehide', () => close?.())
  const initial = location.hash.slice(1)
  select(Object.hasOwn(tools, initial) ? initial : 'verify')
}
