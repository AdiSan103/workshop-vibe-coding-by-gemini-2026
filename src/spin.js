import { onSnapshot, query, orderBy } from 'firebase/firestore'
import { configured, karya } from './firebase.js'

const $ = (id) => document.getElementById(id)
const wheel = $('wheel'), btn = $('spinBtn'), result = $('result'), count = $('count')
const COLORS = [['#FF5A1F', '#131312'], ['#131312', '#EDEBE4'], ['#E9E6DC', '#131312'], ['#FFE3D6', '#131312']]
let items = [], rot = 0, spinning = false

if (!configured) {
  count.textContent = 'Firebase belum dikonfigurasi.'
  throw new Error('Firebase env missing')
}

// realtime: every submitted karya joins the wheel automatically
onSnapshot(query(karya, orderBy('createdAt', 'asc')), (snap) => {
  items = snap.docs.map((d) => d.data())
  if (!spinning) draw()
}, (err) => {
  console.error(err)
  count.textContent = 'Gagal memuat data.'
})

function draw() {
  const n = items.length, s = 360 / n
  count.textContent = `${n} karya di roda`
  btn.disabled = !n
  if (!n) count.textContent = 'Belum ada karya. Kirim dulu di halaman utama.'
  if (!n) return wheel.replaceChildren(), (wheel.style.background = 'var(--paper-2)')
  // n % 4 == 1 would put two equal colors side by side at the seam
  const col = (i) => COLORS[(n % 4 === 1 && i === n - 1 ? 1 : i) % 4]
  wheel.style.background = `conic-gradient(${items.map((_, i) => `${col(i)[0]} ${i * s}deg ${(i + 1) * s}deg`).join(',')})`
  wheel.replaceChildren(...items.map((it, i) => {
    const el = document.createElement('span')
    el.textContent = it.nama
    el.style.color = col(i)[1]
    el.style.transform = `rotate(${(i + 0.5) * s - 90}deg)`
    // ponytail: labels get cramped past ~40 entries; hide labels or list winners separately if the class grows
    if (n > 24) el.style.fontSize = '11px'
    return el
  }))
}

btn.addEventListener('click', async () => {
  if (spinning || !items.length) return
  const entries = items, n = entries.length, s = 360 / n
  const win = Math.floor(Math.random() * n)
  // land slice center under the top pointer, after 6 full turns
  const target = rot - (rot % 360) + 360 * 6 + (360 - (win + 0.5) * s)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  spinning = true
  btn.disabled = true
  result.replaceChildren()
  await wheel.animate(
    [{ transform: `rotate(${rot}deg)` }, { transform: `rotate(${target}deg)` }],
    { duration: reduce ? 0 : 5000, easing: 'cubic-bezier(.12,.6,.15,1)', fill: 'forwards' },
  ).finished
  wheel.style.transform = `rotate(${(rot = target)}deg)`
  wheel.getAnimations().forEach((a) => a.cancel())
  showWinner(entries[win])
  spinning = false
  draw()
})

function showWinner(it) {
  const name = document.createElement('h2')
  name.textContent = it.nama
  const cita = document.createElement('p')
  cita.className = 'muted'
  cita.textContent = `Calon ${it.citaCita}`
  const kids = [Object.assign(document.createElement('span'), { className: 'label mono', textContent: 'Terpilih' }), name, cita]
  if (/^https?:\/\//i.test(it.link)) {
    kids.push(Object.assign(document.createElement('a'), { href: it.link, target: '_blank', rel: 'noopener noreferrer', className: 'c-link', textContent: 'Lihat project ↗' }))
  }
  result.replaceChildren(...kids)
}
