import { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      setTodos(data)
    } catch (err) {
      setError('할일 목록을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async (e) => {
    e.preventDefault()
    if (!input.trim()) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: input.trim() }),
      })
      const newTodo = await res.json()
      setTodos([newTodo, ...todos])
      setInput('')
    } catch (err) {
      setError('할일 추가에 실패했습니다.')
    }
  }

  const toggleTodo = async (id, isCompleted) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !isCompleted }),
      })
      const updated = await res.json()
      setTodos(todos.map((t) => (t._id === id ? updated : t)))
    } catch (err) {
      setError('할일 수정에 실패했습니다.')
    }
  }

  const deleteTodo = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      setTodos(todos.filter((t) => t._id !== id))
    } catch (err) {
      setError('할일 삭제에 실패했습니다.')
    }
  }

  const remaining = todos.filter((t) => !t.isCompleted).length

  return (
    <div className="container">
      <div className="card">
        <header className="header">
          <h1 className="title">할일 목록</h1>
          {!loading && (
            <span className="badge">{remaining}개 남음</span>
          )}
        </header>

        <form className="form" onSubmit={addTodo}>
          <input
            className="input"
            type="text"
            placeholder="새 할일을 입력하세요..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn-add" type="submit">추가</button>
        </form>

        {error && (
          <div className="error" onClick={() => setError(null)}>
            {error}
          </div>
        )}

        <ul className="todo-list">
          {loading ? (
            <li className="empty">불러오는 중...</li>
          ) : todos.length === 0 ? (
            <li className="empty">할일이 없습니다. 추가해보세요!</li>
          ) : (
            todos.map((todo) => (
              <li key={todo._id} className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}>
                <button
                  className={`checkbox ${todo.isCompleted ? 'checked' : ''}`}
                  onClick={() => toggleTodo(todo._id, todo.isCompleted)}
                  aria-label="완료 토글"
                >
                  {todo.isCompleted && (
                    <svg viewBox="0 0 12 10" fill="none">
                      <polyline points="1,5 4.5,8.5 11,1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <span className="todo-title">{todo.title}</span>
                <button
                  className="btn-delete"
                  onClick={() => deleteTodo(todo._id)}
                  aria-label="삭제"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))
          )}
        </ul>

        {todos.length > 0 && (
          <footer className="footer">
            <span>{todos.length}개 중 {todos.filter(t => t.isCompleted).length}개 완료</span>
          </footer>
        )}
      </div>
    </div>
  )
}

export default App
