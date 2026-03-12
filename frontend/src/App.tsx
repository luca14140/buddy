import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import AdminPortal from './components/AdminPortal'
import DriverPortal from './components/DriverPortal'
import ParentPortal from './components/ParentPortal'

function App() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      setUser(JSON.parse(stored))
    }
  }, [])

  const handleLogin = (userData: any) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.clear()
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={
          user.role === 'admin' ? <AdminPortal user={user} onLogout={handleLogout} /> : <Navigate to="/" />
        } />
        <Route path="/driver/*" element={
          user.role === 'driver' ? <DriverPortal user={user} onLogout={handleLogout} /> : <Navigate to="/" />
        } />
        <Route path="/parent/*" element={
          user.role === 'parent' ? <ParentPortal user={user} onLogout={handleLogout} /> : <Navigate to="/" />
        } />
        <Route path="*" element={
          <Navigate to={`/${user.role}`} replace />
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
