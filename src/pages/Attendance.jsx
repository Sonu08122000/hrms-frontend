import { useEffect, useState, useCallback } from 'react'
// import React from 'react'

import { Plus, CalendarX, Filter, Trash2, CalendarCheck, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { attendanceService, employeeService } from '../services/api'
import {
  LoadingScreen, ErrorBanner, PageHeader, EmptyState,
  Modal, ConfirmDialog, Spinner, Badge, Avatar
} from '../components/ui'

// ── Mark Attendance Modal ──────────────────────────────────────────────────
function MarkModal({ isOpen, onClose, onSuccess, employees }) {
  const today = new Date().toISOString().slice(0, 10)
  const INIT  = { employee_id: '', date: today, status: 'Present' }
  const [form, setForm]       = useState(INIT)
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.employee_id) e.employee_id = 'Please select an employee'
    if (!form.date)        e.date        = 'Date is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async () => {
    if (!validate()) return
    try {
      setLoading(true)
      const emp = employees.find(e => e.id === form.employee_id)
      await attendanceService.mark(form)
      toast.success(`Attendance marked for ${emp?.full_name}`)
      setForm(INIT); setErrors({})
      onSuccess(); onClose()
    } catch (e) { toast.error(e.message) }
    finally     { setLoading(false) }
  }

  const handleClose = () => { setForm(INIT); setErrors({}); onClose() }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Mark Attendance">
      <div className="form-group">
        <label className="form-label">Employee</label>
        <div className="select-wrapper">
          <select
            className={`form-select ${errors.employee_id ? 'error' : ''}`}
            value={form.employee_id}
            onChange={e => set('employee_id', e.target.value)}
          >
            <option value="">Select employee…</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name} ({emp.employee_id})
              </option>
            ))}
          </select>
        </div>
        {errors.employee_id && <span className="form-error">{errors.employee_id}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Date</label>
        <input
          type="date"
          className={`form-input ${errors.date ? 'error' : ''}`}
          value={form.date}
          max={new Date().toISOString().slice(0, 10)}
          onChange={e => set('date', e.target.value)}
        />
        {errors.date && <span className="form-error">{errors.date}</span>}
      </div>

      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label">Status</label>
        <div className="status-toggle">
          {['Present', 'Absent'].map(s => (
            <button
              key={s}
              type="button"
              className={`status-btn ${s.toLowerCase()} ${form.status === s ? 'active' : ''}`}
              onClick={() => set('status', s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={handleClose} disabled={loading}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? <Spinner /> : <CalendarCheck size={15} />}
          Mark Attendance
        </button>
      </div>
    </Modal>
  )
}

// ── Attendance Page ────────────────────────────────────────────────────────
export default function Attendance() {
  const [records, setRecords]   = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [markOpen, setMarkOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [filtersOpen, setFiltersOpen]   = useState(false)

  const [filterEmp,  setFilterEmp]  = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo,   setFilterTo]   = useState('')

  const hasFilters = filterEmp || filterFrom || filterTo

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null)
      const params = {}
      if (filterEmp)  params.employee_id = filterEmp
      if (filterFrom) params.date_from   = filterFrom
      if (filterTo)   params.date_to     = filterTo
      const [att, emps] = await Promise.all([
        attendanceService.getAll(params),
        employeeService.getAll(),
      ])
      setRecords(att); setEmployees(emps)
    } catch (e) { setError(e.message) }
    finally     { setLoading(false) }
  }, [filterEmp, filterFrom, filterTo])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await attendanceService.remove(deleteTarget.id)
      toast.success('Record deleted.')
      setDeleteTarget(null); load()
    } catch (e) { toast.error(e.message) }
    finally     { setDeleting(false) }
  }

  const clearFilters = () => { setFilterEmp(''); setFilterFrom(''); setFilterTo('') }

  const presentCount = records.filter(r => r.status === 'Present').length
  const absentCount  = records.filter(r => r.status === 'Absent').length

  if (loading) return <LoadingScreen />

  return (
    <div className="anim-up">
      <PageHeader
        title="Attendance"
        subtitle={`${records.length} record${records.length !== 1 ? 's' : ''}${hasFilters ? ' (filtered)' : ''}`}
        action={
          <div className="flex-row">
            <button
              className={`btn btn-secondary ${hasFilters ? 'active' : ''}`}
              style={hasFilters ? { borderColor: 'var(--accentbdr)', color: 'var(--accent)' } : {}}
              onClick={() => setFiltersOpen(v => !v)}
            >
              <Filter size={14} />
              {hasFilters ? 'Filtered' : 'Filter'}
              {hasFilters && (
                <span style={{
                  background: 'var(--accent)', color: '#fff',
                  borderRadius: '99px', fontSize: 10, fontWeight: 700,
                  width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {[filterEmp, filterFrom, filterTo].filter(Boolean).length}
                </span>
              )}
            </button>
            <button className="btn btn-primary" onClick={() => setMarkOpen(true)}>
              <Plus size={15} /> Mark Attendance
            </button>
          </div>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      {/* Filters Panel */}
      {filtersOpen && (
        <div className="filter-bar">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Employee</label>
            <div className="select-wrapper">
              <select className="form-select" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
                <option value="">All employees</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">From Date</label>
            <input type="date" className="form-input" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">To Date</label>
            <input type="date" className="form-input" value={filterTo} onChange={e => setFilterTo(e.target.value)} />
          </div>
          {hasFilters && (
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
                <X size={13} /> Clear
              </button>
            </div>
          )}
        </div>
      )}

      {/* Summary Pills */}
      {records.length > 0 && (
        <div className="summary-pills">
          <span className="pill pill-green"><span className="pill-dot" />{presentCount} Present</span>
          <span className="pill pill-red"><span className="pill-dot" />{absentCount} Absent</span>
        </div>
      )}

      {/* Table */}
      <div className="card">
        {records.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title={hasFilters ? 'No records match your filters' : 'No attendance records yet'}
            description={hasFilters ? 'Try adjusting or clearing your filters.' : 'Start marking attendance for your employees.'}
            action={
              hasFilters
                ? <button className="btn btn-secondary" onClick={clearFilters}><X size={13} /> Clear Filters</button>
                : <button className="btn btn-primary" onClick={() => setMarkOpen(true)}><Plus size={14} /> Mark Attendance</button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Emp ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div className="flex-row">
                        <Avatar name={r.employee_name} />
                        <span style={{ fontWeight: 600, color: 'var(--text1)' }}>{r.employee_name}</span>
                      </div>
                    </td>
                    <td className="text-mono">{r.employee_emp_id}</td>
                    <td>{format(new Date(r.date + 'T00:00:00'), 'EEE, dd MMM yyyy')}</td>
                    <td><Badge status={r.status} /></td>
                    <td>
                      <button className="btn btn-danger" onClick={() => setDeleteTarget(r)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <MarkModal
        isOpen={markOpen}
        onClose={() => setMarkOpen(false)}
        onSuccess={load}
        employees={employees}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Record"
        message={`Delete attendance record for ${deleteTarget?.employee_name} on ${
          deleteTarget?.date ? format(new Date(deleteTarget.date + 'T00:00:00'), 'dd MMM yyyy') : ''
        }? This cannot be undone.`}
      />
    </div>
  )
}
