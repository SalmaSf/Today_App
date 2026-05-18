import { useState, useEffect } from 'react'
import { collection, doc, onSnapshot, addDoc, deleteDoc, orderBy, query } from 'firebase/firestore'
import { db } from '../lib/firebase'

export function useAnchors(uid) {
  const [anchors, setAnchors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) return
    const q = query(
      collection(db, 'users', uid, 'anchors'),
      orderBy('date', 'asc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setAnchors(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [uid])

  async function addAnchor(label, date) {
    if (!uid || !label.trim() || !date) return
    await addDoc(collection(db, 'users', uid, 'anchors'), {
      label: label.trim(),
      date,
      createdAt: new Date(),
    })
  }

  async function deleteAnchor(id) {
    await deleteDoc(doc(db, 'users', uid, 'anchors', id))
  }

  return { anchors, loading, addAnchor, deleteAnchor }
}