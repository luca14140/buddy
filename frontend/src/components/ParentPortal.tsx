import { useState, useEffect, useCallback } from 'react'
import API from '../api'

interface Props { user: any; onLogout: () => void }

export default function ParentPortal({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState('children')
  const [children, setChildren] = useState<any[]>([])
  const [trips, setTrips] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [buses, setBuses] = useState<any[]>([])
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null)
  const [form, setForm] = useState<any>({})

  const loadData = useCallback(async () => {
    try {
      const [st, tr, al, sc, bs] = await Promise.all([
        API.get('/students/', { params: { parent: user.id } }),
        API.get('/trips/'),
        API.get('/alerts/'),
        API.get('/schools/'),
        API.get('/buses/'),
      ])
      setChildren(st.data); setTrips(tr.data)
      setAlerts(al.data); setSchools(sc.data); setBuses(bs.data)
    } catch (e) { console.error(e) }
  }, [user.id])

  useEffect(() => { loadData() }, [loadData])

  const childBusIds = children.map(c => c.bus)
  const myTrips = trips.filter(t => childBusIds.includes(t.bus))
  const myAlerts = alerts.filter(a => childBusIds.includes(a.bus))

  const openCreate = (type: string) => { setForm({ parent: user.id }); setModal({ type, data: null }) }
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

  const tabs = [
    { key: 'children', icon: '👧', label: 'My Children' },
    { key: 'tracking', icon: '📍', label: 'Trip Status' },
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
      students: [
        { label: 'name' }, { label: 'roll_number' }, { label: 'grade' },
        { label: 'school', type: 'select', options: schools.map(s => ({ value: s.id, label: s.name })) },
        { label: 'bus', type: 'select', options: buses.map(b => ({ value: b.id, label: b.bus_number })) },
        { label: 'pickup_address' },
      ],
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <h2>{isEdit ? 'Edit' : 'Add'} Child</h2>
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
            <button className="modal-save" onClick={handleSave}>{isEdit ? 'Update' : 'Add Child'}</button>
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
              <div className="user-role">Parent</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'children' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">My Children</h1>
                <p className="page-title-sub">Track your children's bus information</p>
              </div>
              <button className="add-btn" onClick={() => openCreate('students')}>+ Add Child</button>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon">👧</div><div className="stat-value">{children.length}</div><div className="stat-label">My Children</div></div>
              <div className="stat-card"><div className="stat-icon">🚌</div><div className="stat-value">{new Set(children.map(c => c.bus)).size}</div><div className="stat-label">Buses Assigned</div></div>
              <div className="stat-card"><div className="stat-icon">🚦</div><div className="stat-value">{myTrips.filter(t => t.status === 'in_progress').length}</div><div className="stat-label">Active Trips</div></div>
              <div className="stat-card"><div className="stat-icon">⚠️</div><div className="stat-value">{myAlerts.filter(a => !a.is_resolved).length}</div><div className="stat-label">Active Alerts</div></div>
            </div>
            <div className="child-cards">
              {children.map(c => (
                <div className="child-card" key={c.id}>
                  <div className="child-card-header">
                    <div className="child-avatar">{c.name[0]}</div>
                    <div style={{flex: 1}}>
                      <div className="child-name">{c.name}</div>
                      <div className="child-info">{c.school_name} • Grade {c.grade}</div>
                    </div>
                    <div className="action-btns">
                      <button className="edit-btn" onClick={() => openEdit('students', c)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete('students', c.id)}>Delete</button>
                    </div>
                  </div>
                  <div className="child-details">
                    <div className="child-detail"><div className="child-detail-label">Roll No</div><div className="child-detail-value">{c.roll_number}</div></div>
                    <div className="child-detail"><div className="child-detail-label">Bus</div><div className="child-detail-value">{c.bus_number || 'Not assigned'}</div></div>
                    <div className="child-detail"><div className="child-detail-label">School</div><div className="child-detail-value">{c.school_name}</div></div>
                    <div className="child-detail"><div className="child-detail-label">Pickup</div><div className="child-detail-value">{c.pickup_address || 'N/A'}</div></div>
                  </div>
                </div>
              ))}
              {children.length === 0 && (
                <div className="empty-state"><div className="icon">👧</div><p>No children added yet. Click "Add Child" to get started.</p></div>
              )}
            </div>
          </>
        )}

        {activeTab === 'tracking' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Trip Status</h1>
                <p className="page-title-sub">Track your children's bus trips</p>
              </div>
            </div>
            {myTrips.length > 0 ? (
              <div className="data-section">
                <div className="data-header"><h3 className="data-title">Recent Trips</h3></div>
                <table className="data-table">
                  <thead><tr><th>Bus</th><th>Route</th><th>Driver</th><th>Type</th><th>Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {myTrips.map(t => (
                      <tr key={t.id}>
                        <td style={{color: 'var(--text-primary)', fontWeight: 500}}>{t.bus_number}</td>
                        <td>{t.route_name}</td><td>{t.driver_name}</td>
                        <td><span className={`badge ${t.trip_type === 'pickup' ? 'badge-info' : 'badge-warning'}`}>{t.trip_type}</span></td>
                        <td>{t.date}</td><td>{statusBadge(t.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="data-section">
                <div className="empty-state"><div className="icon">🚦</div><p>No trips found for your children's buses.</p></div>
              </div>
            )}
          </>
        )}

        {activeTab === 'alerts' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Alerts</h1>
                <p className="page-title-sub">Notifications about your children's buses</p>
              </div>
            </div>
            <div className="data-section">
              <div className="data-header"><h3 className="data-title">Recent Alerts</h3></div>
              {myAlerts.length > 0 ? myAlerts.map(a => (
                <div className="alert-item" key={a.id}>
                  <div className={`alert-icon ${a.alert_type}`}>
                    {a.alert_type === 'speed' ? '🏎️' : a.alert_type === 'sos' ? '🆘' : a.alert_type === 'deviation' ? '↩️' : a.alert_type === 'delay' ? '⏰' : '🔔'}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">{a.title}</div>
                    <div className="alert-message">{a.message}</div>
                    <div className="alert-time">{a.bus_number && `Bus: ${a.bus_number}`} • {a.is_resolved ? '✅ Resolved' : '⚠️ Unresolved'}</div>
                  </div>
                </div>
              )) : (
                <div className="empty-state"><div className="icon">🔔</div><p>No alerts at this time. Everything looks good!</p></div>
              )}
            </div>
          </>
        )}

        {renderModal()}
      </main>
    </div>
  )
}
