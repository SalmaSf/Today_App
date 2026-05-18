// src/components/AnchorList.jsx
import { useState } from 'react'

function daysUntil(dateStr) {
  const target = new Date(dateStr)
  const now    = new Date()
  target.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.round((target - now) / 86_400_000)
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

function DaysLabel({ dateStr }) {
  const days = daysUntil(dateStr)
  if (days < 0)  return <span className="badge badge-past">passed</span>
  if (days === 0) return <span className="badge badge-today">today</span>
  if (days === 1) return <span className="badge badge-soon">tomorrow</span>
  if (days <= 7)  return <span className="badge badge-soon">in {days} days</span>
  return <span className="badge badge-far">in {days} days</span>
}

export function AnchorList({ anchors, onAdd, onDelete }) {
  const [label, setLabel] = useState('')
  const [date,  setDate]  = useState('')

  function handleAdd() {
    if (!label.trim() || !date) return
    onAdd(label, date)
    setLabel('')
    setDate('')
  }

  // Only show upcoming + today, hide far past
  const visible = anchors.filter(a => daysUntil(a.date) >= -30)

  return (
    <section className="section">
      <div className="section-header">
        <span className="section-label">anchors</span>
      </div>
      <p className="anchors-note">
        Deadlines and important dates — visible so nothing sneaks up on you,
        but not yours to worry about today.
      </p>

      <div className="anchors-list">
        {visible.length === 0 && (
          <div className="empty-hint">No anchors yet.</div>
        )}
        {visible.map(anchor => (
          <div key={anchor.id} className="anchor-row">
            <div className="anchor-info">
              <span className="anchor-label">{anchor.label}</span>
              <span className="anchor-date">{formatDate(anchor.date)}</span>
            </div>
            <div className="anchor-right">
              <DaysLabel dateStr={anchor.date} />
              <button
                className="delete-btn"
                onClick={() => onDelete(anchor.id)}
                aria-label="Delete anchor"
              >×</button>
            </div>
          </div>
        ))}
      </div>

      <div className="add-row add-anchor-row">
        <input
          className="text-input"
          type="text"
          value={label}
          onChange={e => setLabel(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Label (e.g. Thesis deadline)"
        />
        <input
          className="text-input date-input"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
        <button className="btn-secondary" onClick={handleAdd}>Add</button>
      </div>
    </section>
  )
}
