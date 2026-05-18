// src/hooks/useProjects.js
import { useState, useEffect } from 'react'
import {
  collection, doc, onSnapshot, addDoc,
  updateDoc, deleteDoc, query, orderBy
} from 'firebase/firestore'
import { db } from '../lib/firebase'

export function useProjects(uid) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) return
    const q = query(
      collection(db, 'users', uid, 'projects'),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [uid])

  async function addProject(name) {
    if (!uid || !name.trim()) return null
    const ref = await addDoc(collection(db, 'users', uid, 'projects'), {
      name: name.trim(),
      subtasks: [],
      generating: true,
      completed: false,
      completedAt: null,
      createdAt: new Date(),
    })
    return ref.id
  }

  async function setSubtasks(projectId, subtasks) {
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      subtasks,
      generating: false,
    })
  }

  async function markSubtaskAdded(projectId, subtaskId) {
    const project = projects.find(p => p.id === projectId)
    if (!project) return
    const updated = project.subtasks.map(t =>
      t.id === subtaskId ? { ...t, addedToday: true } : t
    )
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      subtasks: updated,
    })
  }

  async function markProjectComplete(projectId) {
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      completed: true,
      completedAt: new Date(),
    })
  }

  async function reopenProject(projectId) {
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      completed: false,
      completedAt: null,
    })
  }

  async function resetSubtaskAdded(projectId) {
    const project = projects.find(p => p.id === projectId)
    if (!project) return
    const updated = project.subtasks.map(t => ({ ...t, addedToday: false }))
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      subtasks: updated,
    })
  }

  async function deleteSubtask(projectId, subtaskId) {
    const project = projects.find(p => p.id === projectId)
    if (!project) return
    const updated = project.subtasks.filter(t => t.id !== subtaskId)
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      subtasks: updated,
    })
  }

  async function deleteProject(projectId) {
    await deleteDoc(doc(db, 'users', uid, 'projects', projectId))
  }

  return {
    projects, loading,
    addProject, setSubtasks,
    markSubtaskAdded, resetSubtaskAdded,
    markProjectComplete, reopenProject,
    deleteSubtask, deleteProject,
  }
}
