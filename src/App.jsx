// src/App.jsx
import { useRef } from 'react'
import { useAuth }          from './hooks/useAuth'
import { useTasks }         from './hooks/useTasks'
import { useAnchors }       from './hooks/useAnchors'
import { useProjects }      from './hooks/useProjects'
import { TaskList }         from './components/TaskList'
import { AnchorList }       from './components/AnchorList'
import { ProjectList }      from './components/ProjectList'
import { SpinWheel }        from './components/SpinWheel'
import { CarryOverModal }   from './components/CarryOverModal'

const QUOTES = [
  "You only have to handle today.",
  "One day is enough.",
  "The present moment is the only place where life happens.",
  "Do what you can, with what you have, where you are.",
  "Today is the only day that exists right now.",
  "Rest when you're weary. Refresh and renew yourself.",
  "Be where you are. Otherwise you will miss your life.",
]

function todayQuote() {
  return QUOTES[new Date().getDate() % QUOTES.length]
}

function formatToday() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

export default function App() {
  const { uid, loading: authLoading } = useAuth()
  const {
    tasks, loading: tasksLoading, yesterdayTasks,
    addTask, toggleTask, deleteTask,
    dismissYesterday, carryOverTasks
  } = useTasks(uid)
  const { anchors,  addAnchor,  deleteAnchor } = useAnchors(uid)
  const {
    projects, addProject, setSubtasks,
    markSubtaskAdded, markProjectComplete, reopenProject,
    deleteSubtask, deleteProject
  } = useProjects(uid)

  const taskDropZoneRef = useRef(null)

  async function handleAddToToday(projectId, subtaskId, text) {
    await addTask(text)
    await markSubtaskAdded(projectId, subtaskId)
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    taskDropZoneRef.current?.classList.add('drop-active')
  }

  function handleDragLeave() {
    taskDropZoneRef.current?.classList.remove('drop-active')
  }

  function handleDrop(e) {
    e.preventDefault()
    taskDropZoneRef.current?.classList.remove('drop-active')
    const text = e.dataTransfer.getData('text/plain')
    if (!text) return
    for (const project of projects) {
      const subtask = (project.subtasks || []).find(t => t.text === text && !t.addedToday)
      if (subtask) { handleAddToToday(project.id, subtask.id, text); return }
    }
    addTask(text)
  }

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-dot" />
      </div>
    )
  }

  return (
    <div className="app">
      {/* Carry-over modal — shown when there are unfinished tasks from yesterday */}
      {yesterdayTasks.length > 0 && !tasksLoading && (
        <CarryOverModal
          tasks={yesterdayTasks}
          onCarryOver={carryOverTasks}
          onDismiss={dismissYesterday}
        />
      )}

      <header className="app-header">
        <div className="header-date">{formatToday()}</div>
        <h1 className="header-title">Today</h1>
        <p className="header-quote">{todayQuote()}</p>
      </header>

      <main className="app-main">

        {/* Top row: tasks (left) + wheel (right) */}
        <div className="top-row">
          <div
            ref={taskDropZoneRef}
            className="drop-zone top-row-tasks"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <TaskList
              tasks={tasks}
              onAdd={addTask}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          </div>

          <div className="top-row-wheel">
            <SpinWheel tasks={tasks} />
          </div>
        </div>

        <div className="divider" />

        <ProjectList
          projects={projects}
          onAdd={addProject}
          onSetSubtasks={setSubtasks}
          onAddToToday={handleAddToToday}
          onDeleteSubtask={deleteSubtask}
          onDeleteProject={deleteProject}
          onComplete={markProjectComplete}
          onReopen={reopenProject}
        />

        <div className="divider" />

        <AnchorList
          anchors={anchors}
          onAdd={addAnchor}
          onDelete={deleteAnchor}
        />
      </main>

      <footer className="app-footer">
        one day at a time
      </footer>
    </div>
  )
}
