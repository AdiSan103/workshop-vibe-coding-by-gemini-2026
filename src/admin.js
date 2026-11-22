import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth'
import { addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { auth, db, karya, configured, ADMIN_EMAIL, FIELDS, readForm } from './firebase.js'

const $ = (id) => document.getElementById(id)

if (!configured) {
  $('loginView').hidden = false
  $('loginStatus').textContent = 'Firebase belum dikonfigurasi (.env kosong).'
  throw new Error('Firebase env missing')
}

// ---------- auth ----------
let unsubscribe = null

onAuthStateChanged(auth, (user) => {
  const isAdmin = user?.email === ADMIN_EMAIL
  if (user && !isAdmin) signOut(auth)
  $('loginView').hidden = isAdmin
  $('dashView').hidden = !isAdmin
  if (isAdmin && !unsubscribe) unsubscribe = onSnapshot(query(karya, orderBy('createdAt', 'desc')), render, onError)
  if (!isAdmin && unsubscribe) { unsubscribe(); unsubscribe = null }
})

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault()
  const f = e.target
  const username = f.username.value.trim()
  // "admin" maps to the admin email; a full email also works
  const email = username.includes('@') ? username : `${username}@example.com`
  $('loginStatus').textContent = ''
  f.querySelector('button').disabled = true
  try {
    await signInWithEmailAndPassword(auth, email, f.password.value)
    f.reset()
  } catch (err) {
    console.error(err)
    $('loginStatus').textContent = err.code === 'auth/too-many-requests'
      ? 'Terlalu banyak percobaan. Coba lagi nanti.'
      : 'Username atau password salah.'
  } finally {
    f.querySelector('button').disabled = false
  }
})

$('logoutBtn').onclick = () => signOut(auth)

// ---------- table ----------
let items = []

function render(snap) {
  items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  draw()
}

function onError(err) {
  console.error(err)
  $('rows').innerHTML = '<tr><td colspan="7" class="muted">Gagal memuat data.</td></tr>'
}

$('search').addEventListener('input', draw)

function draw() {
  const q = $('search').value.trim().toLowerCase()
  const shown = items.filter((it) => !q || `${it.nama} ${it.citaCita}`.toLowerCase().includes(q))
  $('count').textContent = q ? `${shown.length} dari ${items.length} karya` : `${items.length} karya`
  if (!shown.length) return ($('rows').innerHTML = '<tr><td colspan="7" class="muted">Tidak ada data.</td></tr>')

  $('rows').replaceChildren(...shown.map((it) => {
    const tr = document.createElement('tr')
    const cell = (text, cls) => {
      const td = document.createElement('td')
      if (cls === 'clip') td.append(Object.assign(document.createElement('div'), { className: 'clip', textContent: text }))
      else td.textContent = text
      if (cls && cls !== 'clip') td.className = cls
      tr.append(td)
      return td
    }
    cell(it.nama, 'strong')
    cell(it.citaCita)
    cell(it.motivasi, 'clip')
    const linkTd = cell('')
    if (/^https?:\/\//i.test(it.link)) {
      const a = Object.assign(document.createElement('a'), { href: it.link, target: '_blank', rel: 'noopener noreferrer', textContent: 'Buka ↗' })
      linkTd.append(a)
    }
    cell(it.kesan, 'clip')
    cell(it.createdAt?.toDate().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) ?? '-', 'mono nowrap')

    const actions = cell('', 'actions')
    const edit = Object.assign(document.createElement('button'), { className: 'ghost sm', textContent: 'Edit' })
    const del = Object.assign(document.createElement('button'), { className: 'danger sm', textContent: 'Hapus' })
    edit.onclick = () => openEdit(it)
    del.onclick = () => remove(it)
    actions.append(edit, del)
    return tr
  }))
}

async function remove(it) {
  if (!confirm(`Hapus karya "${it.nama}"? Tindakan ini tidak bisa dibatalkan.`)) return
  try {
    await deleteDoc(doc(db, 'karya', it.id))
  } catch (err) {
    console.error(err)
    alert('Gagal menghapus. Pastikan Firestore rules sudah di-publish.')
  }
}

// ---------- create / edit dialog ----------
const dialog = $('editDialog')
const editForm = $('editForm')
let editingId = null

function openEdit(it) {
  editingId = it?.id ?? null
  $('editTitle').textContent = it ? 'Edit karya' : 'Tambah karya'
  FIELDS.forEach((k) => (editForm.elements[k].value = it?.[k] ?? ''))
  setEditStatus('')
  dialog.showModal()
}

$('addBtn').onclick = () => openEdit(null)
$('closeEdit').onclick = () => dialog.close()

editForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const { data, error } = readForm(editForm)
  if (error) return setEditStatus(error, true)
  $('saveBtn').disabled = true
  try {
    if (editingId) await updateDoc(doc(db, 'karya', editingId), data)
    else await addDoc(karya, { ...data, createdAt: serverTimestamp() })
    dialog.close()
  } catch (err) {
    console.error(err)
    setEditStatus('Gagal menyimpan. Pastikan Firestore rules sudah di-publish.', true)
  } finally {
    $('saveBtn').disabled = false
  }
})

function setEditStatus(msg, isError = false) {
  $('editStatus').textContent = msg
  $('editStatus').classList.toggle('error', isError)
}
