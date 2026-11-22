import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore, collection } from 'firebase/firestore'

export const env = import.meta.env
export const configured = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID)

// must match isAdmin() in firestore.rules
export const ADMIN_EMAIL = 'admin@example.com'
export const FIELDS = ['nama', 'citaCita', 'motivasi', 'link', 'kesan']

export const app = configured ? initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
}) : null
export const db = app && getFirestore(app)
export const auth = app && getAuth(app)
export const karya = db && collection(db, 'karya')

// reads a karya form, returns { data } or { error }
export function readForm(form) {
  const data = Object.fromEntries(FIELDS.map((k) => [k, String(form.elements[k].value).trim()]))
  if (Object.values(data).some((v) => !v)) return { error: 'Lengkapi semua kolom dulu.' }
  if (!/^https?:\/\/\S+\.\S+/.test(data.link)) return { error: 'Link harus diawali http:// atau https://' }
  return { data }
}
