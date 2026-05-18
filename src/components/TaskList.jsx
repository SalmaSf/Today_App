// src/components/TaskList.jsx
import { useState } from 'react'

export function TaskList({ tasks, onAdd, onToggle, onDelete }) {
  const [input, setInput] = useState('')

  function handleAdd() {
    if (!input.trim()) return
    onAdd(input)
    setInput('')
  }

  const done  = tasks.filter(t => t.done).length
  const total = tasks.length
  const pct   = total ? Math.round((done / total) * 100) : 0

  return (
    <section className="section">
      <div className="section-header">
        <span className="section-label">today's plans</span>
        {total > 0 && (
          <span className="tasks-meta">{done}/{total} done</span>
        )}
      </div>

      {total > 0 && (
        <div className="progress-track">
          <div className="progress-fill" style={{ width: pct + '%' }} />
        </div>
      )}

      <div className="add-row">
        <input
          className="text-input"
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="What's one thing you want to do today?"
          autoComplete="off"
        />
        <button className="btn-primary" onClick={handleAdd}>Add</button>
      </div>

      <div className="task-list">
        {tasks.length === 0 && (
          <div className="empty-hint">Nothing yet — today is wide open.</div>
        )}
        {tasks.map(task => (
          <div key={task.id} className={`task-row ${task.done ? 'done' : ''}`}>
            <button
              className={`check-circle ${task.done ? 'checked' : ''}`}
              onClick={() => onToggle(task.id, task.done)}
              aria-label="Toggle done"
            >
              {task.done && <CheckIcon />}
            </button>
            <span className="task-text">{task.text}</span>
            <button
              className="delete-btn"
              onClick={() => onDelete(task.id)}
              aria-label="Delete task"
            >×</button>
          </div>
        ))}
      </div>
    </section>
  )
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
