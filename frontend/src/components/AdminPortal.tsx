import { useState, useEffect, useCallback } from 'react'
import API from '../api'

interface Props { user: any; onLogout: () => void }

export default function AdminPortal({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [dashboard, setDashboard] = useState<any>(null)
  const [schools, setSchools] = useState<any[]>([])
  const [routes, setRoutes] = useState<any[]>([])
  const [buses, setBuses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [trips, setTrips] = useState<any[]>([])
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null)
  const [form, setForm] = useState<any>({})

  const loadData = useCallback(async () => {
    try {
      const [d, sc, rt, bs, st, us, al, tr] = await Promise.all([
        API.get('/dashboard/'), API.get('/schools/'), API.get('/routes/'),
        API.get('/buses/'), API.get('/students/'), API.get('/users/'),
        API.get('/alerts/'), API.get('/trips/'),
      ])
      setDashboard(d.data); setSchools(sc.data); setRoutes(rt.data);
      setBuses(bs.data); setStudents(st.data); setUsers(us.data);
      setAlerts(al.data); setTrips(tr.data)
    } catch (e) { console.error(e) }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const openCreate = (type: string) => {
    setForm({})
    setModal({ type, data: null })
  }

  const openEdit = (type: string, data: any) => {
    setForm({ ...data })
    setModal({ type, data })
  }

  const handleDelete = async (type: string, id: number) => {
    if (!confirm('Are you sure you want to delete this?')) return
    try {
      await API.delete(`/${type}/${id}/`)
      loadData()
    } catch (e) { console.error(e) }
  }

  const handleSave = async () => {
    if (!modal) return
    try {
      if (modal.data) {
        await API.put(`/${modal.type}/${modal.data.id}/`, form)
      } else {
        await API.post(`/${modal.type}/`, form)
      }
      setModal(null)
      loadData()
    } catch (e: any) {
      alert(JSON.stringify(e.response?.data || 'Error saving'))
    }
  }

  const tabs = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'schools', icon: '🏫', label: 'Schools' },
    { key: 'routes', icon: '🗺️', label: 'Routes' },
    { key: 'buses', icon: '🚌', label: 'Buses' },
    { key: 'students', icon: '👨‍🎓', label: 'Students' },
    { key: 'users', icon: '👥', label: 'Users' },
    { key: 'trips', icon: '🚦', label: 'Trips' },
    { key: 'alerts', icon: '🔔', label: 'Alerts' },
  ]

  const renderModal = () => {
    if (!modal) return null
    const isEdit = !!modal.data

    const fields: Record<string, { label: string; type?: string; options?: any[] }[]> = {
      schools: [
        { label: 'name' }, { label: 'address' }, { label: 'contact_email', type: 'email' },
        { label: 'contact_phone' }, { label: 'principal_name' },
      ],
      routes: [
        { label: 'name' }, { label: 'school', type: 'select', options: schools.map(s => ({ value: s.id, label: s.name })) },
        { label: 'start_location' }, { label: 'end_location' }, { label: 'stops' },
        { label: 'distance_km', type: 'number' }, { label: 'estimated_time_min', type: 'number' },
      ],
      buses: [
        { label: 'bus_number' }, { label: 'capacity', type: 'number' },
        { label: 'driver', type: 'select', options: users.filter(u => u.role === 'driver').map(u => ({ value: u.id, label: `${u.first_name} ${u.last_name}` })) },
        { label: 'route', type: 'select', options: routes.map(r => ({ value: r.id, label: r.name })) },
      ],
      students: [
        { label: 'name' }, { label: 'roll_number' }, { label: 'grade' },
        { label: 'school', type: 'select', options: schools.map(s => ({ value: s.id, label: s.name })) },
        { label: 'parent', type: 'select', options: users.filter(u => u.role === 'parent').map(u => ({ value: u.id, label: `${u.first_name} ${u.last_name}` })) },
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
        { label: 'pickup_address' },
      ],
      users: [
        { label: 'username' }, { label: 'email', type: 'email' },
        { label: 'first_name' }, { label: 'last_name' },
        { label: 'role', type: 'select', options: [{ value: 'admin', label: 'Admin' }, { value: 'driver', label: 'Driver' }, { value: 'parent', label: 'Parent' }] },
        { label: 'phone' }, ...(!isEdit ? [{ label: 'password', type: 'password' }] : []),
      ],
      trips: [
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
        { label: 'route', type: 'select', options: routes.map(r => ({ value: r.id, label: r.name })) },
        { label: 'driver', type: 'select', options: users.filter(u => u.role === 'driver').map(u => ({ value: u.id, label: `${u.first_name} ${u.last_name}` })) },
        { label: 'trip_type', type: 'select', options: [{ value: 'pickup', label: 'Pickup' }, { value: 'drop', label: 'Drop' }] },
        { label: 'status', type: 'select', options: [{ value: 'scheduled', label: 'Scheduled' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' }] },
        { label: 'date', type: 'date' },
      ],
      alerts: [
        { label: 'title' }, { label: 'message' },
        { label: 'alert_type', type: 'select', options: [{ value: 'speed', label: 'Speed Violation' }, { value: 'deviation', label: 'Route Deviation' }, { value: 'sos', label: 'SOS Emergency' }, { value: 'delay', label: 'Trip Delay' }, { value: 'attendance', label: 'Attendance' }, { value: 'general', label: 'General' }] },
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
      ],
    }

    const currentFields = fields[modal.type] || []

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <h2>{isEdit ? 'Edit' : 'Add'} {modal.type.slice(0, -1)}</h2>
          {currentFields.map(f => (
            <div className="form-group" key={f.label}>
              <label>{f.label.replace(/_/g, ' ')}</label>
              {f.type === 'select' ? (
                <select value={form[f.label] || ''} onChange={e => setForm({ ...form, [f.label]: e.target.value })}>
                  <option value="">Select...</option>
                  {f.options?.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input
                  type={f.type || 'text'}
                  value={form[f.label] || ''}
                  onChange={e => setForm({ ...form, [f.label]: e.target.value })}
                  placeholder={`Enter ${f.label.replace(/_/g, ' ')}`}
                />
              )}
            </div>
          ))}
          <div className="modal-actions">
            <button className="modal-cancel" onClick={() => setModal(null)}>Cancel</button>
            <button className="modal-save" onClick={handleSave}>{isEdit ? 'Update' : 'Create'}</button>
          </div>
        </div>
      </div>
    )
  }

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      completed: 'badge-success', in_progress: 'badge-warning',
      scheduled: 'badge-info', cancelled: 'badge-danger'
    }
    return <span className={`badge ${map[s] || 'badge-default'}`}>{s.replace(/_/g, ' ')}</span>
  }

  return (
    <div className="portal-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🚌</div>
          <div className="sidebar-logo-text">Bus<span>Buddy</span></div>
        </div>
        <nav className="sidebar-nav">
          {tabs.map(t => (
            <button key={t.key} className={`nav-item ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}>
              <span className="nav-icon">{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.first_name?.[0]}{user.last_name?.[0]}</div>
            <div className="user-details">
              <div className="user-name">{user.first_name} {user.last_name}</div>
              <div className="user-role">{user.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Admin Dashboard</h1>
                <p className="page-title-sub">Welcome back, {user.first_name}!</p>
              </div>
            </div>
            {dashboard && (
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-icon">🏫</div><div className="stat-value">{dashboard.total_schools}</div><div className="stat-label">Schools</div></div>
                <div className="stat-card"><div className="stat-icon">👨‍🎓</div><div className="stat-value">{dashboard.total_students}</div><div className="stat-label">Students</div></div>
                <div className="stat-card"><div className="stat-icon">🚌</div><div className="stat-value">{dashboard.total_buses}</div><div className="stat-label">Buses</div></div>
                <div className="stat-card"><div className="stat-icon">🗺️</div><div className="stat-value">{dashboard.total_routes}</div><div className="stat-label">Routes</div></div>
                <div className="stat-card"><div className="stat-icon">👨‍✈️</div><div className="stat-value">{dashboard.total_drivers}</div><div className="stat-label">Drivers</div></div>
                <div className="stat-card"><div className="stat-icon">🚦</div><div className="stat-value">{dashboard.active_trips}</div><div className="stat-label">Active Trips</div></div>
              </div>
            )}
            <div className="data-section">
              <div className="data-header"><h3 className="data-title">Recent Alerts</h3></div>
              {dashboard?.recent_alerts?.map((a: any) => (
                <div className="alert-item" key={a.id}>
                  <div className={`alert-icon ${a.alert_type}`}>⚠️</div>
                  <div className="alert-content">
                    <div className="alert-title">{a.title}</div>
                    <div className="alert-message">{a.message}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'schools' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Schools Management</h3>
              <button className="add-btn" onClick={() => openCreate('schools')}>+ Add School</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Name</th><th>Address</th><th>Email</th><th>Phone</th><th>Principal</th><th>Students</th><th>Actions</th></tr></thead>
              <tbody>
                {schools.map(s => (
                  <tr key={s.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{s.name}</td>
                    <td>{s.address}</td><td>{s.contact_email}</td><td>{s.contact_phone}</td>
                    <td>{s.principal_name}</td><td>{s.student_count}</td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('schools', s)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('schools', s.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'routes' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Routes Management</h3>
              <button className="add-btn" onClick={() => openCreate('routes')}>+ Add Route</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Name</th><th>School</th><th>From</th><th>To</th><th>Distance</th><th>Time</th><th>Actions</th></tr></thead>
              <tbody>
                {routes.map(r => (
                  <tr key={r.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{r.name}</td>
                    <td>{r.school_name}</td><td>{r.start_location}</td><td>{r.end_location}</td>
                    <td>{r.distance_km} km</td><td>{r.estimated_time_min} min</td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('routes', r)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('routes', r.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'buses' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Buses Management</h3>
              <button className="add-btn" onClick={() => openCreate('buses')}>+ Add Bus</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Bus Number</th><th>Capacity</th><th>Driver</th><th>Route</th><th>Students</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {buses.map(b => (
                  <tr key={b.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{b.bus_number}</td>
                    <td>{b.capacity}</td><td>{b.driver_name}</td><td>{b.route_name}</td>
                    <td>{b.student_count}</td>
                    <td><span className={`badge ${b.is_active ? 'badge-success' : 'badge-danger'}`}>{b.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('buses', b)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('buses', b.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Students Management</h3>
              <button className="add-btn" onClick={() => openCreate('students')}>+ Add Student</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Name</th><th>Roll No</th><th>Grade</th><th>School</th><th>Parent</th><th>Bus</th><th>Actions</th></tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{s.name}</td>
                    <td>{s.roll_number}</td><td>{s.grade}</td><td>{s.school_name}</td>
                    <td>{s.parent_name}</td><td>{s.bus_number}</td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('students', s)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('students', s.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Users Management</h3>
              <button className="add-btn" onClick={() => openCreate('users')}>+ Add User</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Username</th><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{u.username}</td>
                    <td>{u.first_name} {u.last_name}</td><td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'driver' ? 'badge-warning' : 'badge-info'}`}>{u.role}</span></td>
                    <td>{u.phone}</td>
                    <td><span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('users', u)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('users', u.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'trips' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Trips Management</h3>
              <button className="add-btn" onClick={() => openCreate('trips')}>+ Add Trip</button>
            </div>
            <table className="data-table">
              <thead><tr><th>ID</th><th>Bus</th><th>Route</th><th>Driver</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {trips.map(t => (
                  <tr key={t.id}>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>#{t.id}</td>
                    <td>{t.bus_number}</td><td>{t.route_name}</td><td>{t.driver_name}</td>
                    <td><span className={`badge ${t.trip_type === 'pickup' ? 'badge-info' : 'badge-warning'}`}>{t.trip_type}</span></td>
                    <td>{t.date}</td><td>{statusBadge(t.status)}</td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('trips', t)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('trips', t.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="data-section">
            <div className="data-header">
              <h3 className="data-title">Alerts Management</h3>
              <button className="add-btn" onClick={() => openCreate('alerts')}>+ Add Alert</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Type</th><th>Title</th><th>Message</th><th>Bus</th><th>Resolved</th><th>Actions</th></tr></thead>
              <tbody>
                {alerts.map(a => (
                  <tr key={a.id}>
                    <td><span className={`badge ${a.alert_type === 'sos' || a.alert_type === 'speed' ? 'badge-danger' : a.alert_type === 'deviation' ? 'badge-warning' : 'badge-info'}`}>{a.alert_type}</span></td>
                    <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{a.title}</td>
                    <td style={{maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{a.message}</td>
                    <td>{a.bus_number}</td>
                    <td><span className={`badge ${a.is_resolved ? 'badge-success' : 'badge-danger'}`}>{a.is_resolved ? 'Yes' : 'No'}</span></td>
                    <td><div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('alerts', a)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('alerts', a.id)}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {renderModal()}
      </main>
    </div>
  )
}
