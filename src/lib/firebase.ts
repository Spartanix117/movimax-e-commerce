import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const db = getFirestore(app)

// Lazy, unlike db above — getAuth() validates the apiKey format immediately
// when called (getFirestore() doesn't), and this module is pulled in by the
// root layout for every page, so a missing/placeholder key at build time
// would otherwise fail `next build` itself. Call sites only ever invoke
// this from inside effects/handlers (never at module scope), so it's never
// reached during server-side prerendering anyway.
let cachedAuth: ReturnType<typeof getAuth> | null = null
export function getFirebaseAuth() {
  if (!cachedAuth) cachedAuth = getAuth(app)
  return cachedAuth
}