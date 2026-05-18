// src/components/ProjectList.jsx
import { useState, useRef } from 'react'
import { breakdownProject } from '../lib/breakdown'

export function ProjectList({
  projects, onAdd, onSetSubtasks, onAddToToday,
  onDeleteSubtask, onDeleteProject, onComplete, onReopen
}) {
  const [input, setInput] = useState('')
  const [expanded, setExpanded] = useState({})
  const [regenerating, setRegenerating] = useState({})
  const [archiveOpen, setArchiveOpen] = useState(false)
  const dragItem = useRef(null)

  const active    = projects.filter(p => !p.completed)
  const completed = projects.filter(p => p.completed)
    .sort((a, b) => (b.completedAt?.seconds ?? 0) - (a.completedAt?.seconds ?? 0))

  async function handleAdd() {
    if (!input.trim()) return
    const name = input.trim()
    setInput('')
    const id = await onAdd(name)
    if (id) {
      setExpanded(e => ({ ...e, [id]: true }))
      const subtasks = await breakdownProject(name)
      await onSetSubtasks(id, subtasks)
    }
  }

  async function handleRegenerate(e, project) {
    e.stopPropagation()
    setRegenerating(r => ({ ...r, [project.id]: true }))
    const subtasks = await breakdownProject(project.name)
    await onSetSubtasks(project.id, subtasks)
    setRegenerating(r => ({ ...r, [project.id]: false }))
  }

  function toggleExpand(id) {
    setExpanded(e => ({ ...e, [id]: !e[id] }))
  }

  function handleDragStart(e, projectId, subtaskId, text) {
    dragItem.current = { projectId, subtaskId, text }
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('text/plain', text)
  }

  function formatCompletedDate(ts) {
    if (!ts) return ''
    const d = ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts)
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const remaining = (project) =>
    (project.subtasks || []).filter(t => !t.addedToday).length

  function renderProject(project, isArchived = false) {
    const isExpanded = expanded[project.id]
    const isRegenerating = regenerating[project.id]

    return (
      <div key={project.id} className={`project-card ${isArchived ? 'project-archived' : ''}`}>
        <div className="project-header" onClick={() => toggleExpand(project.id)}>
          <div className="project-header-left">
            <span className="project-chevron">{isExpanded ? '▾' : '▸'}</span>
            <span className="project-name">{project.name}</span>
            {isArchived ? (
              <span className="completed-badge">done</span>
            ) : (
              !project.generating && !isRegenerating && (
                <span className="project-count">{remaining(project)} left</span>
              )
            )}
          </div>
          <div className="project-header-actions">
            {!isArchived && !project.generating && (
              <button
                className="regenerate-btn"
                onClick={e => handleRegenerate(e, project)}
                disabled={isRegenerating}
                title="Regenerate tasks"
              >
                {isRegenerating ? '…' : '↻'}
              </button>
            )}
            {isArchived ? (
              <button
                className="reopen-btn"
                onClick={e => { e.stopPropagation(); onReopen(project.id) }}
                title="Reopen project"
              >reopen</button>
            ) : null}
            <button
              className="delete-btn"
              style={{ opacity: 1 }}
              onClick={e => { e.stopPropagation(); onDeleteProject(project.id) }}
              aria-label="Delete project"
            >×</button>
          </div>
        </div>

        {isExpanded && (
          <div className="project-tasks">
            {isArchived && project.completedAt && (
              <div className="completed-date-row">
                Completed {formatCompletedDate(project.completedAt)}
              </div>
            )}

            {project.generating || isRegenerating ? (
              <div className="generating-state">
                <span className="generating-dot" />
                <span className="generating-dot" />
                <span className="generating-dot" />
                <span style={{ marginLeft: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                  {isRegenerating ? 'Trying a different breakdown…' : 'Breaking it down…'}
                </span>
              </div>
            ) : (project.subtasks || []).length === 0 ? (
              <div className="empty-hint" style={{ padding: '0.75rem 0.75rem' }}>
                No tasks — hit ↻ to regenerate.
              </div>
            ) : (
              <>
                {(project.subtasks || []).map(subtask => (
                  <div
                    key={subtask.id}
                    className={`subtask-row ${subtask.addedToday ? 'subtask-added' : ''}`}
                    draggable={!subtask.addedToday && !isArchived}
                    onDragStart={e => handleDragStart(e, project.id, subtask.id, subtask.text)}
                  >
                    <span className="drag-handle">⠿</span>
                    <span className="subtask-text">{subtask.text}</span>
                    {!isArchived && (
                      <div className="subtask-actions">
                        {subtask.addedToday ? (
                          <span className="added-badge">added</span>
                        ) : (
                          <button
                            className="add-today-btn"
                            onClick={() => onAddToToday(project.id, subtask.id, subtask.text)}
                          >+ today</button>
                        )}
                        <button
                          className="delete-btn"
                          onClick={() => onDeleteSubtask(project.id, subtask.id)}
                        >×</button>
                      </div>
                    )}
                  </div>
                ))}

                {/* Mark complete button — only on active projects */}
                {!isArchived && (
                  <div className="mark-complete-row">
                    <button
                      className="mark-complete-btn"
                      onClick={e => { e.stopPropagation(); onComplete(project.id) }}
                    >
                      Mark project complete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="section">
      <div className="section-header">
        <span className="section-label">projects</span>
      </div>
      <p className="anchors-note">
        Name a project — AI breaks it into tasks. Drag or tap any task to add it to today.
      </p>

      <div className="add-row">
        <input
          className="text-input"
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="e.g. Write bachelor thesis introduction"
          autoComplete="off"
        />
        <button className="btn-primary" onClick={handleAdd}>Add</button>
      </div>

      <div className="projects-list">
        {active.length === 0 && completed.length === 0 && (
          <div className="empty-hint">No projects yet.</div>
        )}
        {active.map(p => renderProject(p, false))}

        {/* Completed archive */}
        {completed.length > 0 && (
          <div className="archive-section">
            <button
              className="archive-toggle"
              onClick={() => setArchiveOpen(o => !o)}
            >
              <span>{archiveOpen ? '▾' : '▸'}</span>
              <span>Completed ({completed.length})</span>
            </button>
            {archiveOpen && (
              <div className="archive-list">
                {completed.map(p => renderProject(p, true))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
