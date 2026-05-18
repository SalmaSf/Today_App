// src/lib/firebase.js
// -----------------------------------------------------------
// 1. Go to https://console.firebase.google.com
// 2. Create a project → Add a web app
// 3. Copy your config values below
// 4. In Firebase console: Build → Firestore Database → Create database (start in test mode)
// 5. In Firebase console: Build → Authentication → Sign-in method → Enable Anonymous
// -----------------------------------------------------------

import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:            "AIzaSyDok78H9H2Az7Odkz-Pl_Sbp7wRNOAECHs",
  authDomain:        "today-app-1598b.firebaseapp.com",
  projectId:         "today-app-1598b",
  storageBucket:     "today-app-1598b.firebasestorage.app",
  messagingSenderId: "275789841763",
  appId:             "1:275789841763:web:3c9cfedc67856c61547f56",
}

const app  = initializeApp(firebaseConfig)
export const db   = getFirestore(app)
export const auth = getAuth(app)
