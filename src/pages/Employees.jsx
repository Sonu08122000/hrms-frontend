import { useEffect, useState } from 'react'
// import React from 'react'
import { Plus, Search, Trash2, UserX } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { employeeService } from '../services/api'
import {
  LoadingScreen, ErrorBanner, PageHeader, EmptyState,
  Modal, ConfirmDialog, Spinner, Avatar
} from '../components/ui'

const DEPARTMENTS = [
  'Engineering','Product','Design','Marketing','Sales',
  'Finance','HR','Operations','Legal','Customer Support',
]

// ── Add Employee Modal ─────────────────────────────────────────────────────
function AddModal({ isOpen, onClose, onSuccess }) {
  const INIT = { employee_id: '', full_name: '', email: '', department: '' }
  const [form, setForm]     = useState(INIT)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.employee_id.trim()) e.employee_id = 'Employee ID is required'
    if (!form.full_name.trim())   e.full_name   = 'Full name is required'
    if (!form.email.trim())       e.email       = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address'
    if (!form.department)         e.department  = 'Please select a department'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async () => {
    if (!validate()) return
    try {
      setLoading(true)
      await employeeService.create(form)
      toast.success(`${form.full_name} added successfully!`)
      setForm(INIT); setErrors({})
      onSuccess(); onClose()
    } catch (e) { toast.error(e.message) }
    finally     { setLoading(false) }
  }

  const handleClose = () => { setForm(INIT); setErrors({}); onClose() }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Employee">
      <div className="form-group">
        <label className="form-label">Employee ID</label>
        <input
          className={`form-input ${errors.employee_id ? 'error' : ''}`}
          placeholder="e.g. EMP-001"
          value={form.employee_id}
          onChange={e => set('employee_id', e.target.value)}
        />
        {errors.employee_id && <span className="form-error">{errors.employee_id}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Full Name</label>
        <input
          className={`form-input ${errors.full_name ? 'error' : ''}`}
          placeholder="e.g. Sarah Johnson"
          value={form.full_name}
          onChange={e => set('full_name', e.target.value)}
        />
        {errors.full_name && <span className="form-error">{errors.full_name}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input
          type="email"
          className={`form-input ${errors.email ? 'error' : ''}`}
          placeholder="sarah@company.com"
          value={form.email}
          onChange={e => set('email', e.target.value)}
        />
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>

      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label">Department</label>
        <div className="select-wrapper">
          <select
            className={`form-select ${errors.department ? 'error' : ''}`}
            value={form.department}
            onChange={e => set('department', e.target.value)}
          >
            <option value="">Select department…</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        {errors.department && <span className="form-error">{errors.department}</span>}
      </div>

      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={handleClose} disabled={loading}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? <Spinner /> : <Plus size={15} />}
          Add Employee
        </button>
      </div>
    </Modal>
  )
}

// ── Employees Page ─────────────────────────────────────────────────────────
export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [search, setSearch]       = useState('')
  const [addOpen, setAddOpen]     = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]   = useState(false)

  const load = async () => {
    try {
      setLoading(true); setError(null)
      setEmployees(await employeeService.getAll())
    } catch (e) { setError(e.message) }
    finally     { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await employeeService.remove(deleteTarget.id)
      toast.success(`${deleteTarget.full_name} removed.`)
      setDeleteTarget(null); load()
    } catch (e) { toast.error(e.message) }
    finally     { setDeleting(false) }
  }

  const filtered = employees.filter(e => {
    const q = search.toLowerCase()
    return (
      e.full_name.toLowerCase().includes(q) ||
      e.employee_id.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q)
    )
  })

  if (loading) return <LoadingScreen />

  return (
    <div className="anim-up">
      <PageHeader
        title="Employees"
        subtitle={`${employees.length} total employee${employees.length !== 1 ? 's' : ''}`}
        action={
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={15} /> Add Employee
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      {/* Search */}
      <div className="search-wrap">
        <Search size={15} />
        <input
          className="search-input"
          placeholder="Search by name, ID, email or department…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState
            icon={UserX}
            title={search ? 'No results found' : 'No employees yet'}
            description={search ? `No employees match "${search}"` : 'Add your first employee to get started.'}
            action={!search && (
              <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
                <Plus size={14} /> Add Employee
              </button>
            )}
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Present Days</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div className="flex-row">
                        <Avatar name={emp.full_name} />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text1)', fontSize: 13.5 }}>{emp.full_name}</div>
                          <div className="text-mono">{emp.employee_id}</div>
                        </div>
                      </div>
                    </td>
                    <td>{emp.email}</td>
                    <td><span className="tag">{emp.department}</span></td>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--green)' }}>{emp.total_present ?? 0}</span>
                      <span style={{ color: 'var(--text3)', fontSize: 12 }}> days</span>
                    </td>
                    <td>{format(new Date(emp.created_at), 'dd MMM yyyy')}</td>
                    <td>
                      <button className="btn btn-danger" onClick={() => setDeleteTarget(emp)} title="Delete">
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

      <AddModal isOpen={addOpen} onClose={() => setAddOpen(false)} onSuccess={load} />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteTarget?.full_name}? All their attendance records will also be removed. This cannot be undone.`}
      />
    </div>
  )
}
