import { useEffect, useState } from 'react'
// import React from 'react'
import { Link } from 'react-router-dom'
import { Users, UserCheck, UserX, TrendingUp, ChevronRight, Calendar, Building2 } from 'lucide-react'
import { format } from 'date-fns'
import { dashboardService, employeeService, attendanceService } from '../services/api'
import { LoadingScreen, ErrorBanner, PageHeader, Badge, Avatar } from '../components/ui'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentEmployees, setRecentEmployees] = useState([])
  const [recentAttendance, setRecentAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    try {
      setLoading(true); setError(null)
      const [s, emps, att] = await Promise.all([
        dashboardService.getStats(),
        employeeService.getAll(),
        attendanceService.getAll(),
      ])
      setStats(s)
      setRecentEmployees(emps.slice(0, 5))
      setRecentAttendance(att.slice(0, 8))
    } catch (e) { setError(e.message) }
    finally     { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (loading) return <LoadingScreen />
  if (error)   return <ErrorBanner message={error} onRetry={load} />

  const statCards = [
    { label: 'Total Employees',  value: stats?.total_employees ?? 0,        icon: Users,     color: 'var(--accent)',  bg: 'var(--accentbg)' },
    { label: 'Present Today',    value: stats?.total_present_today ?? 0,    icon: UserCheck, color: 'var(--green)',   bg: 'var(--greenbg)'  },
    { label: 'Absent Today',     value: stats?.total_absent_today ?? 0,     icon: UserX,     color: 'var(--red)',     bg: 'var(--redbg)'    },
    { label: 'Attendance Rate',  value: `${stats?.attendance_rate_today ?? 0}%`, icon: TrendingUp, color: 'var(--yellow)', bg: 'var(--yellowbg)' },
  ]

  return (
    <div className="anim-up">
      <PageHeader
        title="Dashboard"
        subtitle={`Today is ${format(new Date(), 'EEEE, MMMM d, yyyy')}`}
      />

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={18} color={color} />
            </div>
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">

        {/* Recent Employees */}
        <div className="card col-2">
          <div className="card-header">
            <div className="card-header-left">
              <Users size={15} color="var(--accent)" />
              <span className="card-title">Recent Employees</span>
            </div>
            <Link to="/employees" className="link-subtle">
              View all <ChevronRight size={13} />
            </Link>
          </div>

          {recentEmployees.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text3)', fontSize: 13 }}>No employees yet.</p>
              <Link to="/employees" className="link-subtle" style={{ marginTop: 8, display: 'inline-flex' }}>
                Add first employee →
              </Link>
            </div>
          ) : (
            <div>
              {recentEmployees.map(emp => (
                <div key={emp.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '11px 20px', borderBottom: '1px solid var(--border)',
                  transition: 'background 0.1s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Avatar name={emp.full_name} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {emp.full_name}
                    </div>
                    <div className="text-mono">{emp.employee_id}</div>
                  </div>
                  <span className="tag">{emp.department}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', background: 'var(--greenbg)', padding: '2px 7px', borderRadius: 6, whiteSpace: 'nowrap' }}>
                    {emp.total_present}d
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Departments */}
        <div className="card">
          <div className="card-header">
            <div className="card-header-left">
              <Building2 size={15} color="var(--accent)" />
              <span className="card-title">Departments</span>
            </div>
          </div>
          <div style={{ padding: '14px' }}>
            {!stats?.departments?.length ? (
              <p style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No departments yet.</p>
            ) : stats.departments.map(dept => {
              const pct = stats.total_employees ? Math.round((dept.count / stats.total_employees) * 100) : 0
              return (
                <div className="dept-item" key={dept.name}>
                  <div className="dept-row">
                    <span className="dept-name">{dept.name}</span>
                    <span className="dept-count">{dept.count}</span>
                  </div>
                  <div className="dept-bar-bg">
                    <div className="dept-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text3)', marginTop: 4 }}>{pct}% of workforce</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="card col-3">
          <div className="card-header">
            <div className="card-header-left">
              <Calendar size={15} color="var(--accent)" />
              <span className="card-title">Recent Attendance</span>
            </div>
            <Link to="/attendance" className="link-subtle">
              View all <ChevronRight size={13} />
            </Link>
          </div>

          {recentAttendance.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text3)', fontSize: 13 }}>No attendance records yet.</p>
              <Link to="/attendance" className="link-subtle" style={{ marginTop: 8, display: 'inline-flex' }}>
                Mark attendance →
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Emp ID</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAttendance.map(r => (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--text1)', fontWeight: 500 }}>{r.employee_name}</td>
                      <td className="text-mono">{r.employee_emp_id}</td>
                      <td>{format(new Date(r.date + 'T00:00:00'), 'dd MMM yyyy')}</td>
                      <td><Badge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
