import { useState, useEffect } from 'react'
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../lib/firebase'

export function useAuth() {
  const [uid, setUid] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUid(user.uid)
      } else {
        const cred = await signInAnonymously(auth)
        setUid(cred.user.uid)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  return { uid, loading }
}