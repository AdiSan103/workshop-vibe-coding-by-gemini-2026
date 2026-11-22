import { getAnalytics, isSupported } from 'firebase/analytics'
import { addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { app, env, configured, karya, readForm } from './firebase.js'

const $ = (id) => document.getElementById(id)
const list = $('list')

if (!configured) {
  list.innerHTML = '<p class="muted">Firebase belum dikonfigurasi. Isi file <code>.env</code> lalu restart <code>npm run dev</code>.</p>'
  $('form').querySelector('button').disabled = true
  throw new Error('Firebase env missing')
}

// analytics is optional; skipped when blocked (adblock, unsupported browser)
isSupported().then((ok) => ok && env.VITE_FIREBASE_MEASUREMENT_ID && getAnalytics(app))

// ---------- form ----------
const form = $('form')
const status = $('status')

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const { data, error } = readForm(form)
  if (error) return setStatus(error, true)

  const btn = form.querySelector('button')
  btn.disabled = true
  setStatus('Mengirim…')
  try {
    await addDoc(karya, { ...data, createdAt: serverTimestamp() })
    form.reset()
    setStatus('Terkirim! Karyamu sudah tampil di daftar.')
  } catch (err) {
    console.error(err)
    setStatus('Gagal mengirim. Coba lagi.', true)
  } finally {
    btn.disabled = false
  }
})

function setStatus(msg, isError = false) {
  status.textContent = msg
  status.classList.toggle('error', isError)
}

// ---------- realtime list ----------
const tpl = $('card')
let items = []

onSnapshot(query(karya, orderBy('createdAt', 'desc')), (snap) => {
  items = snap.docs.map((d) => d.data())
  renderList()
  renderNames()
  $('total').textContent = `${items.length} karya`
  $('total2').textContent = items.length ? `${items.length} total` : ''
}, (err) => {
  console.error(err)
  list.innerHTML = '<p class="muted">Gagal memuat data. Cek konfigurasi & Firestore rules.</p>'
})

function renderList() {
  if (!items.length) return (list.innerHTML = '<p class="muted">Belum ada karya. Kirim yang pertama!</p>')
  list.replaceChildren(...items.map((it) => {
    const el = tpl.content.cloneNode(true)
    el.querySelector('.c-nama').textContent = it.nama
    el.querySelector('.c-cita').textContent = `Cita-cita: ${it.citaCita}`
    el.querySelector('.c-motivasi').textContent = `“${it.motivasi}”`
    el.querySelector('.c-kesan').textContent = it.kesan
    el.querySelector('.c-date').textContent = it.createdAt?.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) ?? 'baru'
    // only http(s) links, blocks javascript: URLs
    const a = el.querySelector('.c-link')
    if (/^https?:\/\//i.test(it.link)) a.href = it.link
    else a.remove()
    return el
  }))
}

function renderNames() {
  const names = items.map((it) => it.nama)
  // doubled so the CSS marquee loops seamlessly
  $('names').textContent = names.length ? [...names, ...names].join('   ✦   ') + '   ✦   ' : ''
}

// ---------- rotating motivation spotlight ----------
let idx = 0
setInterval(showQuote, 6000)
setTimeout(showQuote, 800)

function showQuote() {
  if (!items.length) return
  const it = items[idx++ % items.length]
  const q = $('quote'), n = $('quoteName')
  q.classList.add('fade')
  setTimeout(() => {
    q.textContent = `“${it.motivasi}”`
    n.textContent = `— ${it.nama}, calon ${it.citaCita}`
    q.classList.remove('fade')
  }, 300)
}
