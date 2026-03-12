import { useState, useEffect, useCallback } from 'react'
import API from '../api'

interface Props { user: any; onLogout: () => void }

export default function DriverPortal({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState('mytrips')
  const [trips, setTrips] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [buses, setBuses] = useState<any[]>([])
  const [routes, setRoutes] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null)
  const [form, setForm] = useState<any>({})

  const loadData = useCallback(async () => {
    try {
      const [tr, al, bs, rt, st] = await Promise.all([
        API.get('/trips/', { params: { driver: user.id } }),
        API.get('/alerts/'),
        API.get('/buses/'),
        API.get('/routes/'),
        API.get('/students/'),
      ])
      setTrips(tr.data); setAlerts(al.data)
      setBuses(bs.data); setRoutes(rt.data); setStudents(st.data)
    } catch (e) { console.error(e) }
  }, [user.id])

  useEffect(() => { loadData() }, [loadData])

  const activeTrips = trips.filter(t => t.status === 'in_progress')
  const completedTrips = trips.filter(t => t.status === 'completed')
  const scheduledTrips = trips.filter(t => t.status === 'scheduled')

  const openCreate = (type: string) => { setForm({}); setModal({ type, data: null }) }
  const openEdit = (type: string, data: any) => { setForm({ ...data }); setModal({ type, data }) }

  const handleDelete = async (type: string, id: number) => {
    if (!confirm('Delete this item?')) return
    try { await API.delete(`/${type}/${id}/`); loadData() } catch (e) { console.error(e) }
  }

  const handleSave = async () => {
    if (!modal) return
    try {
      if (modal.data) await API.put(`/${modal.type}/${modal.data.id}/`, form)
      else await API.post(`/${modal.type}/`, form)
      setModal(null); loadData()
    } catch (e: any) { alert(JSON.stringify(e.response?.data || 'Error')) }
  }

  const updateTripStatus = async (tripId: number, status: string) => {
    try {
      await API.patch(`/trips/${tripId}/`, { status })
      loadData()
    } catch (e) { console.error(e) }
  }

  const tabs = [
    { key: 'mytrips', icon: '🚦', label: 'My Trips' },
    { key: 'passengers', icon: '👨‍🎓', label: 'Passengers' },
    { key: 'alerts', icon: '🔔', label: 'Alerts' },
  ]

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      completed: 'badge-success', in_progress: 'badge-warning',
      scheduled: 'badge-info', cancelled: 'badge-danger'
    }
    return <span className={`badge ${map[s] || 'badge-default'}`}>{s.replace(/_/g, ' ')}</span>
  }

  const renderModal = () => {
    if (!modal) return null
    const isEdit = !!modal.data

    const fields: Record<string, { label: string; type?: string; options?: any[] }[]> = {
      trips: [
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
        { label: 'route', type: 'select', options: routes.map(r => ({ value: r.id, label: r.name })) },
        { label: 'trip_type', type: 'select', options: [{ value: 'pickup', label: 'Pickup' }, { value: 'drop', label: 'Drop' }] },
        { label: 'status', type: 'select', options: [{ value: 'scheduled', label: 'Scheduled' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' }] },
        { label: 'date', type: 'date' },
      ],
      alerts: [
        { label: 'title' }, { label: 'message' },
        { label: 'alert_type', type: 'select', options: [{ value: 'sos', label: 'SOS Emergency' }, { value: 'delay', label: 'Trip Delay' }, { value: 'general', label: 'General' }] },
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
      ],
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <h2>{isEdit ? 'Edit' : 'Add'} {modal.type.slice(0, -1)}</h2>
          {(fields[modal.type] || []).map(f => (
            <div className="form-group" key={f.label}>
              <label>{f.label.replace(/_/g, ' ')}</label>
              {f.type === 'select' ? (
                <select value={form[f.label] || ''} onChange={e => setForm({ ...form, [f.label]: e.target.value })}>
                  <option value="">Select...</option>
                  {f.options?.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input type={f.type || 'text'} value={form[f.label] || ''} placeholder={`Enter ${f.label.replace(/_/g, ' ')}`}
                  onChange={e => setForm({ ...form, [f.label]: e.target.value })} />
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
              <div className="user-role">Driver</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'mytrips' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">My Trips</h1>
                <p className="page-title-sub">Manage your assigned trips</p>
              </div>
              <button className="add-btn" onClick={() => { setForm({ driver: user.id }); setModal({ type: 'trips', data: null }) }}>+ New Trip</button>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon">🟢</div><div className="stat-value">{activeTrips.length}</div><div className="stat-label">Active Trips</div></div>
              <div className="stat-card"><div className="stat-icon">📅</div><div className="stat-value">{scheduledTrips.length}</div><div className="stat-label">Scheduled</div></div>
              <div className="stat-card"><div className="stat-icon">✅</div><div className="stat-value">{completedTrips.length}</div><div className="stat-label">Completed</div></div>
              <div className="stat-card"><div className="stat-icon">🚌</div><div className="stat-value">{trips.length}</div><div className="stat-label">Total Trips</div></div>
            </div>
            <div className="data-section">
              <div className="data-header"><h3 className="data-title">All My Trips</h3></div>
              <table className="data-table">
                <thead><tr><th>ID</th><th>Bus</th><th>Route</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {trips.map(t => (
                    <tr key={t.id}>
                      <td style={{color: 'var(--text-primary)', fontWeight: 500}}>#{t.id}</td>
                      <td>{t.bus_number}</td><td>{t.route_name}</td>
                      <td><span className={`badge ${t.trip_type === 'pickup' ? 'badge-info' : 'badge-warning'}`}>{t.trip_type}</span></td>
                      <td>{t.date}</td><td>{statusBadge(t.status)}</td>
                      <td><div className="action-btns">
                        {t.status === 'scheduled' && (
                          <button className="edit-btn" onClick={() => updateTripStatus(t.id, 'in_progress')}>▶ Start</button>
                        )}
                        {t.status === 'in_progress' && (
                          <button className="edit-btn" style={{background: 'rgba(34,197,94,0.15)', color: 'var(--success)', borderColor: 'rgba(34,197,94,0.2)'}}
                            onClick={() => updateTripStatus(t.id, 'completed')}>✓ Complete</button>
                        )}
                        <button className="edit-btn" onClick={() => openEdit('trips', t)}>Edit</button>
                        <button className="delete-btn" onClick={() => handleDelete('trips', t.id)}>Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'passengers' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Passengers</h1>
                <p className="page-title-sub">Students assigned to your bus</p>
              </div>
            </div>
            <div className="child-cards">
              {students.filter(s => buses.some(b => b.driver === user.id && b.id === s.bus)).map(s => (
                <div className="child-card" key={s.id}>
                  <div className="child-card-header">
                    <div className="child-avatar">{s.name[0]}</div>
                    <div>
                      <div className="child-name">{s.name}</div>
                      <div className="child-info">{s.school_name} • Grade {s.grade}</div>
                    </div>
                  </div>
                  <div className="child-details">
                    <div className="child-detail"><div className="child-detail-label">Roll No</div><div className="child-detail-value">{s.roll_number}</div></div>
                    <div className="child-detail"><div className="child-detail-label">Bus</div><div className="child-detail-value">{s.bus_number}</div></div>
                    <div className="child-detail"><div className="child-detail-label">Parent</div><div className="child-detail-value">{s.parent_name}</div></div>
                    <div className="child-detail"><div className="child-detail-label">Pickup</div><div className="child-detail-value">{s.pickup_address}</div></div>
                  </div>
                </div>
              ))}
              {students.filter(s => buses.some(b => b.driver === user.id && b.id === s.bus)).length === 0 && (
                <div className="empty-state"><div className="icon">👨‍🎓</div><p>No students assigned to your bus yet.</p></div>
              )}
            </div>
          </>
        )}

        {activeTab === 'alerts' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Alerts</h1>
                <p className="page-title-sub">View and report alerts</p>
              </div>
              <button className="add-btn" onClick={() => openCreate('alerts')}>+ Report Alert</button>
            </div>
            <div className="data-section">
              <div className="data-header"><h3 className="data-title">All Alerts</h3></div>
              {alerts.map(a => (
                <div className="alert-item" key={a.id}>
                  <div className={`alert-icon ${a.alert_type}`}>
                    {a.alert_type === 'speed' ? '🏎️' : a.alert_type === 'sos' ? '🆘' : a.alert_type === 'deviation' ? '↩️' : a.alert_type === 'delay' ? '⏰' : '🔔'}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">{a.title}</div>
                    <div className="alert-message">{a.message}</div>
                    <div className="alert-time">{a.bus_number && `Bus: ${a.bus_number}`} • {a.is_resolved ? '✅ Resolved' : '⚠️ Unresolved'}</div>
                  </div>
                  <div className="action-btns">
                    <button className="edit-btn" onClick={() => openEdit('alerts', a)}>Edit</button>
                    <button className="delete-btn" onClick={() => handleDelete('alerts', a.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {renderModal()}
      </main>
    </div>
  )
}
