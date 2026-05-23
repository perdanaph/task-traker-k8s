import { useState, useEffect } from 'react'

const API = ''

function App() {
  const [tasks, setTasks] = useState([])
  const [input, setInput] = useState('')

  const fetchTasks = async () => {
    const res = await fetch(`${API}/api/tasks`)
    const data = await res.json()
    setTasks(data)
  }

  useEffect(() => { fetchTasks() }, [])

  const addTask = async () => {
    if (!input.trim()) return
    await fetch(`${API}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: input })
    })
    setInput('')
    fetchTasks()
  }

  const toggleTask = async (id) => {
    await fetch(`${API}/api/tasks/${id}`, { method: 'PATCH' })
    fetchTasks()
  }

  const deleteTask = async (id) => {
    await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px' }}>
      <h1>📋 Task Manager</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Tambah task baru..."
          style={{ flex: 1, padding: '8px 12px', fontSize: 16, borderRadius: 6, border: '1px solid #ccc' }}
        />
        <button
          onClick={addTask}
          style={{ padding: '8px 16px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 16 }}
        >
          Tambah
        </button>
      </div>

      {tasks.length === 0 && (
        <p style={{ color: '#888', textAlign: 'center' }}>Belum ada task. Tambahkan sekarang!</p>
      )}

      {tasks.map(task => (
        <div key={task.id} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '12px 16px', marginBottom: 8,
          background: '#f9f9f9', borderRadius: 8,
          border: '1px solid #eee'
        }}>
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => toggleTask(task.id)}
            style={{ width: 18, height: 18, cursor: 'pointer' }}
          />
          <span style={{
            flex: 1, fontSize: 16,
            textDecoration: task.done ? 'line-through' : 'none',
            color: task.done ? '#aaa' : '#222'
          }}>
            {task.title}
          </span>
          <button
            onClick={() => deleteTask(task.id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#e55' }}
          >
            🗑
          </button>
        </div>
      ))}

      <p style={{ color: '#aaa', fontSize: 13, textAlign: 'right', marginTop: 16 }}>
        {tasks.filter(t => t.done).length}/{tasks.length} selesai
      </p>
    </div>
  )
}

export default App