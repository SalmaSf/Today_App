// src/components/CarryOverModal.jsx
import { useState } from 'react'

export function CarryOverModal({ tasks, onCarryOver, onDismiss }) {
  const [selected, setSelected] = useState(new Set())

  function toggle(text) {
    setSelected(s => {
      const next = new Set(s)
      next.has(text) ? next.delete(text) : next.add(text)
      return next
    })
  }

  function handleCarryOver() {
    onCarryOver([...selected])
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">Yesterday's unfinished tasks</div>
          <p className="modal-subtitle">
            Pick any you want to carry into today. The rest are let go.
          </p>
        </div>

        <div className="modal-tasks">
          {tasks.map(task => (
            <div
              key={task.id}
              className={`modal-task-row ${selected.has(task.text) ? 'selected' : ''}`}
              onClick={() => toggle(task.text)}
            >
              <div className={`modal-checkbox ${selected.has(task.text) ? 'checked' : ''}`}>
                {selected.has(task.text) && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className="modal-task-text">{task.text}</span>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onDismiss}>
            let them go
          </button>
          <button
            className="btn-primary"
            onClick={handleCarryOver}
            disabled={selected.size === 0}
          >
            carry over {selected.size > 0 ? `(${selected.size})` : ''}
          </button>
        </div>
      </div>
    </div>
  )
}
