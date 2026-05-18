// src/hooks/useTasks.js
import { useState, useEffect } from 'react'
import {
  collection, doc, onSnapshot, addDoc, updateDoc,
  deleteDoc, query, where, writeBatch, getDocs
} from 'firebase/firestore'
import { db } from '../lib/firebase'

function todayKey() {
  return new Date().toISOString().split('T')[0]
}

export function useTasks(uid) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [yesterdayTasks, setYesterdayTasks] = useState([]) // unfinished from yesterday

  useEffect(() => {
    if (!uid) return
    const today = todayKey()

    const checkYesterday = async () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yKey = yesterday.toISOString().split('T')[0]

      // Find unfinished tasks from yesterday
      const yQuery = query(
        collection(db, 'users', uid, 'tasks'),
        where('date', '==', yKey),
        where('done', '==', false)
      )
      const ySnap = await getDocs(yQuery)
      if (!ySnap.empty) {
        setYesterdayTasks(ySnap.docs.map(d => ({ id: d.id, ...d.data() })))
      }

      // Delete ALL tasks older than today (including yesterday after we've read them)
      const old = query(
        collection(db, 'users', uid, 'tasks'),
        where('date', '<', today)
      )
      const oldSnap = await getDocs(old)
      if (!oldSnap.empty) {
        const batch = writeBatch(db)
        oldSnap.docs.forEach(d => batch.delete(d.ref))
        await batch.commit()
      }
    }
    checkYesterday()

    const q = query(
      collection(db, 'users', uid, 'tasks'),
      where('date', '==', today)
    )
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      data.sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0))
      setTasks(data)
      setLoading(false)
    })
    return unsub
  }, [uid])

  async function addTask(text) {
    if (!uid || !text.trim()) return
    await addDoc(collection(db, 'users', uid, 'tasks'), {
      text: text.trim(),
      done: false,
      date: todayKey(),
      createdAt: new Date(),
    })
  }

  async function toggleTask(id, current) {
    await updateDoc(doc(db, 'users', uid, 'tasks', id), { done: !current })
  }

  async function deleteTask(id) {
    await deleteDoc(doc(db, 'users', uid, 'tasks', id))
  }

  function dismissYesterday() {
    setYesterdayTasks([])
  }

  async function carryOverTasks(selected) {
    for (const text of selected) {
      await addTask(text)
    }
    setYesterdayTasks([])
  }

  return { tasks, loading, yesterdayTasks, addTask, toggleTask, deleteTask, dismissYesterday, carryOverTasks }
}
