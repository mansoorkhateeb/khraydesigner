import { useState, useRef, useMemo, useCallback } from 'react'
import { useStore } from '../store'
import { formatCurrency, formatDate, statusColor, STATUSES, PAYMENT_METHODS } from '../utils'
import { generateReceiptPDF } from '../receiptPdf'
import Modal from '../components/Modal'
import {
  Plus, Search, Filter, MoreVertical, Pencil, Trash2,
  IndianRupee, CalendarDays, ChevronDown, ChevronUp, Clock,
  FileImage, Wrench, StickyNote, CreditCard, Download,
  RotateCcw, Tag, FolderOpen, X, Eye, Upload,
  FileText, Palette, Check, Layers, Image, Lock
} from 'lucide-react'

/* ─── Tiny helpers ─── */
const Badge = ({ children, className = '' }) => (
  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${className}`}>{children}</span>
)

const emptyProject = () => ({
  name: '', clientId: '', serviceType: '', price: '',
  status: 'Inquiry', deadline: '',
  startDate: '', completedDate: '', notes: '', resources: '', tags: '',
  deliverables: [], resourceFiles: [], revisions: 0,
  bulkMode: false, quantity: 1, pricePerItem: '',
})

export default function Projects({ showToast, projectClientFilter, setProjectClientFilter, openNewOrder, externalShowForm, setExternalShowForm, prefilledClientId }) {
  const { clients, projects, services, getClient, addClient, addProject, editProject, deleteProject, addPayment, getProjectPayments, getProjectPaid, addReceipt, uploadFile, deleteFile } = useStore()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [_showForm, _setShowForm] = useState(false)
  const [quickClientName, setQuickClientName] = useState('')
  const [showQuickClient, setShowQuickClient] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProject())
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('overview')
  const [showPayModal, setShowPayModal] = useState(false)
  const [payForm, setPayForm] = useState({ amount: '', method: 'UPI', date: new Date().toISOString().slice(0, 10), note: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [menuOpen, setMenuOpen] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const deliveryRef = useRef(null)
  const resourceRef = useRef(null)

  const showForm = _showForm || externalShowForm
  const setShowForm = (v) => { _setShowForm(v); if (setExternalShowForm) setExternalShowForm(v) }

  /* filters */
  const filtered = useMemo(() => {
    let list = [...projects]
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (getClient(p.clientId)?.name || '').toLowerCase().includes(search.toLowerCase()))
    if (statusFilter) list = list.filter(p => p.status === statusFilter)
    if (projectClientFilter) list = list.filter(p => p.clientId === projectClientFilter)
    return list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  }, [projects, search, statusFilter, projectClientFilter])

  /* form open / close */
  const openNew = (clientId) => {
    const f = emptyProject()
    if (clientId) f.clientId = clientId
    if (prefilledClientId) f.clientId = prefilledClientId
    setForm(f)
    setEditing(null)
    setShowAdvanced(false)
    setShowForm(true)
  }
  const openEdit = (p) => {
    setForm({
      name: p.name, clientId: p.clientId, serviceType: p.serviceType || '',
      price: p.price, status: p.status, deadline: p.deadline || '',
      startDate: p.startDate || '', completedDate: p.completedDate || '',
      notes: p.notes || '', resources: p.resources || '', tags: p.tags || '',
      deliverables: p.deliverables || [], resourceFiles: p.resourceFiles || [],
      revisions: p.revisions || 0,
      bulkMode: p.bulkMode || false, quantity: p.quantity || 1, pricePerItem: p.pricePerItem || '',
    })
    setEditing(p.id)
    setShowAdvanced(true)
    setShowForm(true)
    setMenuOpen(null)
  }
  const closeForm = () => { setShowForm(false); setEditing(null); setShowAdvanced(false) }

  /* smart autofill when selecting service */
  const handleServiceChange = (serviceName) => {
    const svc = services.find(s => s.name === serviceName)
    setForm(f => ({
      ...f,
      serviceType: serviceName,
      name: f.name || serviceName,
      price: f.price || svc?.price || '',
      pricePerItem: f.pricePerItem || svc?.price || '',
    }))
  }

  /* save project */
  const saveProject = async () => {
    if (!form.clientId) return showToast('Select a client', 'error')
    if (!form.serviceType && !form.name.trim()) return showToast('Select a service or enter a name', 'error')

    const finalName = form.name.trim() || form.serviceType
    const finalPrice = form.bulkMode
      ? Number(form.pricePerItem || 0) * Number(form.quantity || 1)
      : Number(form.price)

    if (!finalPrice || finalPrice <= 0) return showToast('Enter a valid price', 'error')

    const data = {
      ...form,
      name: finalName,
      price: finalPrice,
      revisions: Number(form.revisions) || 0,
      quantity: form.bulkMode ? Number(form.quantity) || 1 : 1,
    }

    if (editing) {
      await editProject(editing, data)
      showToast('Project updated!')
      if (selected?.id === editing) setSelected({ ...selected, ...data })
    } else {
      await addProject(data)
      showToast('Order created!')
    }
    closeForm()
  }

  /* delete */
  const handleDelete = async (id) => {
    await deleteProject(id)
    showToast('Project deleted')
    setConfirmDelete(null)
    setMenuOpen(null)
    if (selected?.id === id) setSelected(null)
  }

  /* payment */
  const openPay = () => { setPayForm({ amount: '', method: 'UPI', date: new Date().toISOString().slice(0, 10), note: '' }); setShowPayModal(true) }
  const savePay = async () => {
    if (!payForm.amount || Number(payForm.amount) <= 0) return showToast('Enter a valid amount', 'error')
    const proj = selected
    const client = getClient(proj.clientId)
    const paid = getProjectPaid(proj.id)
    const remaining = Number(proj.price) - paid - Number(payForm.amount)

    await addPayment({ projectId: proj.id, clientId: proj.clientId, amount: Number(payForm.amount), method: payForm.method, date: payForm.date, note: payForm.note })
    await addReceipt({
      projectId: proj.id, clientName: client?.name || 'Unknown', clientPhone: client?.phone || '',
      projectName: proj.name, serviceType: proj.serviceType, totalAmount: proj.price,
      amountPaid: Number(payForm.amount), remaining: Math.max(0, remaining),
      paymentMethod: payForm.method, date: payForm.date,
    })

    if (remaining <= 0) await editProject(proj.id, { status: 'Paid' })
    showToast('Payment recorded & receipt generated!')
    setShowPayModal(false)
    const updatedProj = { ...proj }
    if (remaining <= 0) updatedProj.status = 'Paid'
    setSelected(updatedProj)
  }

  /* ── Final Delivery files (public, shown as thumbnail) ── */
  const handleDeliveryAttach = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) { showToast('File too large (max 50MB)', 'error'); continue }
      const fileMeta = await uploadFile(selected.id, file, 'deliverables')
      if (!fileMeta) { showToast('Upload failed', 'error'); continue }
      const updated = [...(selected.deliverables || []), fileMeta]
      await editProject(selected.id, { deliverables: updated })
      setSelected(prev => ({ ...prev, deliverables: updated }))
      showToast('Final delivery added!')
    }
    e.target.value = ''
  }

  const removeDeliverable = async (delId) => {
    const del = (selected.deliverables || []).find(d => d.id === delId)
    if (del?.storagePath) await deleteFile(del.storagePath)
    const updated = (selected.deliverables || []).filter(d => d.id !== delId)
    await editProject(selected.id, { deliverables: updated })
    setSelected(prev => ({ ...prev, deliverables: updated }))
    showToast('Delivery removed')
  }

  /* ── Resource files (private, internal tracking) ── */
  const handleResourceAttach = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) { showToast('File too large (max 50MB)', 'error'); continue }
      const fileMeta = await uploadFile(selected.id, file, 'resources')
      if (!fileMeta) { showToast('Upload failed', 'error'); continue }
      const updated = [...(selected.resourceFiles || []), fileMeta]
      await editProject(selected.id, { resourceFiles: updated })
      setSelected(prev => ({ ...prev, resourceFiles: updated }))
      showToast('Resource added!')
    }
    e.target.value = ''
  }

  const removeResource = async (resId) => {
    const res = (selected.resourceFiles || []).find(r => r.id === resId)
    if (res?.storagePath) await deleteFile(res.storagePath)
    const updated = (selected.resourceFiles || []).filter(r => r.id !== resId)
    await editProject(selected.id, { resourceFiles: updated })
    setSelected(prev => ({ ...prev, resourceFiles: updated }))
    showToast('Resource removed')
  }

  /* project detail */
  const openDetail = (p) => { setSelected(p); setTab('overview'); setMenuOpen(null) }

  /* debounced notes save */
  const notesTimer = useRef(null)
  const debouncedSaveNotes = useCallback((id, notes) => {
    clearTimeout(notesTimer.current)
    notesTimer.current = setTimeout(() => editProject(id, { notes }), 600)
  }, [editProject])

  const selPaid = selected ? getProjectPaid(selected.id) : 0
  const selRemaining = selected ? Number(selected.price) - selPaid : 0
  const selPayments = selected ? getProjectPayments(selected.id) : []

  // trigger external open
  if (externalShowForm && !_showForm && !editing) {
    const f = emptyProject()
    if (prefilledClientId) f.clientId = prefilledClientId
    if (form.clientId !== (prefilledClientId || '')) {
      setForm(f)
    }
  }

  return (
    <div>
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} project{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => openNew()} className="flex items-center gap-2 px-5 py-2.5 bg-khray text-white rounded-xl text-sm font-semibold hover:bg-khray-dark transition-all cursor-pointer">
          <Plus size={18} /> New Order
        </button>
      </div>

      {/* ─── Search & Filters ─── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects or clients..."
            className="w-full pl-10 pr-4 py-2.5 bg-dark-800/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 transition-colors placeholder:text-gray-600" />
        </div>
        <button onClick={() => setShowFilters(f => !f)} className="flex items-center gap-2 px-4 py-2.5 bg-dark-800/60 border border-dark-600/50 rounded-xl text-sm text-gray-400 hover:text-gray-300 cursor-pointer transition-colors">
          <Filter size={15} /> Filters {(statusFilter || projectClientFilter) && <span className="w-1.5 h-1.5 bg-khray rounded-full" />}
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 mb-8 p-4 bg-dark-800/40 rounded-xl">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-dark-700 border border-dark-600/50 rounded-lg text-sm cursor-pointer focus:outline-none focus:border-khray/50">
            <option value="">All Status</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={projectClientFilter} onChange={e => setProjectClientFilter(e.target.value)}
            className="px-3 py-2 bg-dark-700 border border-dark-600/50 rounded-lg text-sm cursor-pointer focus:outline-none focus:border-khray/50">
            <option value="">All Clients</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {(statusFilter || projectClientFilter) && (
            <button onClick={() => { setStatusFilter(''); setProjectClientFilter('') }} className="text-xs text-khray-light hover:underline cursor-pointer">Clear</button>
          )}
        </div>
      )}

      {/* ─── Project Grid ─── */}
      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <FolderOpen size={44} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-500 mb-2">No projects found</p>
          <button onClick={() => openNew()} className="text-sm text-khray hover:underline cursor-pointer">Create your first order</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(p => {
            const client = getClient(p.clientId)
            const thumb = (p.deliverables || []).find(d => d.type?.startsWith('image/'))
            return (
              <div key={p.id} className="group bg-dark-800/50 rounded-2xl overflow-hidden hover:bg-dark-800 transition-all duration-200 cursor-pointer"
                onClick={() => openDetail(p)}>
                {/* Final Delivery Thumbnail — 16:9 */}
                {thumb ? (
                  <div className="relative aspect-video bg-dark-900 overflow-hidden">
                    <img src={thumb.url} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 via-transparent to-transparent" />
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-dark-800 to-dark-900 flex items-center justify-center">
                    <Image size={28} className="text-dark-600" />
                  </div>
                )}

                <div className="p-4">
                  {/* Name + menu */}
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-gray-100 truncate flex-1 mr-2 text-sm">{p.name}</h3>
                    <div className="relative flex-shrink-0">
                      <button onClick={e => { e.stopPropagation(); setMenuOpen(menuOpen === p.id ? null : p.id) }}
                        className="p-1 rounded-md text-gray-600 hover:text-gray-300 opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                        <MoreVertical size={16} />
                      </button>
                      {menuOpen === p.id && (
                        <div className="absolute right-0 top-7 bg-dark-700 border border-dark-600/50 rounded-xl shadow-xl z-10 w-32 py-1">
                          <button onClick={e => { e.stopPropagation(); openEdit(p) }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-dark-600/50 cursor-pointer"><Pencil size={13} /> Edit</button>
                          <button onClick={e => { e.stopPropagation(); setConfirmDelete(p.id); setMenuOpen(null) }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-dark-600/50 cursor-pointer"><Trash2 size={13} /> Delete</button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Client */}
                  <p className="text-xs text-gray-500 mb-3">{client?.name || 'No client'}</p>

                  {/* Status + Price row */}
                  <div className="flex items-center justify-between">
                    <Badge className={statusColor(p.status)}>{p.status}</Badge>
                    <span className="text-sm font-bold text-khray-light">{formatCurrency(p.price)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ─── Delete Confirm ─── */}
      {confirmDelete && (
        <Modal title="Delete Project?" onClose={() => setConfirmDelete(null)}>
          <p className="text-gray-400 mb-6">This will also delete all related payments. This can't be undone.</p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm rounded-lg hover:bg-dark-600/50 text-gray-400 cursor-pointer">Cancel</button>
            <button onClick={() => handleDelete(confirmDelete)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 cursor-pointer">Delete</button>
          </div>
        </Modal>
      )}

      {/* ─── New / Edit Order Form ─── */}
      {showForm && (
        <Modal title={editing ? 'Edit Order' : 'New Order'} onClose={closeForm} wide>
          <div className="space-y-5">
            {/* Primary fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Client *</label>
                <div className="flex gap-2">
                  <select value={form.clientId} onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}
                    className="flex-1 px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm cursor-pointer focus:outline-none focus:border-khray/50">
                    <option value="">Select client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <button type="button" onClick={() => setShowQuickClient(q => !q)}
                    className="px-2.5 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-gray-500 hover:text-khray-light hover:border-khray/50 transition-colors cursor-pointer" title="Quick add client">
                    <Plus size={16} />
                  </button>
                </div>
                {showQuickClient && (
                  <div className="flex gap-2 mt-2">
                    <input value={quickClientName} onChange={e => setQuickClientName(e.target.value)}
                      placeholder="New client name" autoFocus
                      className="flex-1 px-3 py-2 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 placeholder:text-gray-600"
                      onKeyDown={async e => {
                        if (e.key === 'Enter' && quickClientName.trim()) {
                          const c = await addClient({ name: quickClientName.trim() })
                          if (c) setForm(f => ({ ...f, clientId: c.id }))
                          setQuickClientName('')
                          setShowQuickClient(false)
                          showToast('Client added!')
                        }
                      }} />
                    <button type="button" onClick={async () => {
                      if (!quickClientName.trim()) return
                      const c = await addClient({ name: quickClientName.trim() })
                      if (c) setForm(f => ({ ...f, clientId: c.id }))
                      setQuickClientName('')
                      setShowQuickClient(false)
                      showToast('Client added!')
                    }} className="px-3 py-2 bg-khray text-white rounded-xl text-xs font-semibold hover:bg-khray-dark cursor-pointer">Add</button>
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Service *</label>
                <select value={form.serviceType} onChange={e => handleServiceChange(e.target.value)}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm cursor-pointer focus:outline-none focus:border-khray/50">
                  <option value="">Select service</option>
                  {services.map(s => <option key={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            {!form.bulkMode && (
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Project Name <span className="text-gray-600">(auto-filled from service)</span></label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 placeholder:text-gray-600" placeholder="e.g. Logo for Cafe Bloom" />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {form.bulkMode ? (
                <>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Quantity</label>
                    <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Price per item (₹)</label>
                    <input type="number" value={form.pricePerItem} onChange={e => setForm(f => ({ ...f, pricePerItem: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" placeholder="0" />
                  </div>
                  <div className="flex items-end pb-1">
                    <p className="text-sm text-gray-400">Total: <span className="font-bold text-khray-light">{formatCurrency((Number(form.pricePerItem) || 0) * (Number(form.quantity) || 1))}</span></p>
                  </div>
                </>
              ) : (
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Price (₹) *</label>
                  <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" placeholder="0" />
                </div>
              )}
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm cursor-pointer focus:outline-none focus:border-khray/50">
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Deadline</label>
                <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" />
              </div>
            </div>

            {/* More Details */}
            <div className="pt-1">
              <button onClick={() => setShowAdvanced(a => !a)}
                className="flex items-center gap-2 text-xs text-gray-500 hover:text-khray-light transition-colors cursor-pointer select-none">
                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showAdvanced ? 'Less details' : 'More details'}
              </button>
            </div>

            {showAdvanced && (
              <div className="space-y-4 pt-2 border-t border-dark-600/30">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.bulkMode} onChange={e => setForm(f => ({ ...f, bulkMode: e.target.checked }))}
                    className="w-4 h-4 rounded accent-khray cursor-pointer" />
                  <span className="text-sm text-gray-400 flex items-center gap-1.5"><Layers size={14} /> Bulk mode (quantity × price per item)</span>
                </label>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                    className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 resize-none placeholder:text-gray-600" placeholder="Client preferences, special instructions..." />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Tags <span className="text-gray-600">(comma separated)</span></label>
                    <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 placeholder:text-gray-600" placeholder="branding, minimal" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Revisions</label>
                    <input type="number" min="0" value={form.revisions} onChange={e => setForm(f => ({ ...f, revisions: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" placeholder="0" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Resources / Tools</label>
                  <input value={form.resources} onChange={e => setForm(f => ({ ...f, resources: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 placeholder:text-gray-600" placeholder="Photoshop, Illustrator, Poppins font..." />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Start Date</label>
                    <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Completed Date</label>
                    <input type="date" value={form.completedDate} onChange={e => setForm(f => ({ ...f, completedDate: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3">
              <button onClick={closeForm} className="px-5 py-2.5 text-sm rounded-xl hover:bg-dark-600/50 text-gray-400 cursor-pointer">Cancel</button>
              <button onClick={saveProject} className="px-6 py-2.5 text-sm bg-khray text-white rounded-xl hover:bg-khray-dark cursor-pointer font-semibold transition-colors">
                {editing ? 'Save Changes' : 'Create Order'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ─── Project Detail View ─── */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-dark-900 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="p-6 flex-shrink-0">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0 mr-4">
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-xl font-bold text-gray-100 truncate">{selected.name}</h2>
                    <Badge className={statusColor(selected.status)}>{selected.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-500">{getClient(selected.clientId)?.name || 'Unknown'} {selected.serviceType && `· ${selected.serviceType}`}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(selected)} className="p-2 rounded-lg hover:bg-dark-700/60 text-gray-500 hover:text-gray-200 cursor-pointer transition-colors">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-dark-700/60 text-gray-500 hover:text-red-400 cursor-pointer transition-colors">
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Price — no progress bar */}
              <div className="mt-5 flex items-center gap-6">
                <div>
                  <span className="text-2xl font-bold text-khray-light">{formatCurrency(selected.price)}</span>
                  <span className="text-sm text-gray-600 ml-1.5">total</span>
                </div>
                <div className="text-right text-sm">
                  <span className="text-emerald-400 font-semibold">{formatCurrency(selPaid)}</span>
                  <span className="text-gray-600"> paid</span>
                  {selRemaining > 0 && <>
                    <span className="text-gray-600 mx-1.5">·</span>
                    <span className="text-red-400 font-semibold">{formatCurrency(selRemaining)}</span>
                    <span className="text-gray-600"> due</span>
                  </>}
                </div>
              </div>

              {/* Tabs — separate Final Delivery & Resources */}
              <div className="flex gap-1 mt-6 border-b border-dark-600/40 -mb-6 overflow-x-auto">
                {[
                  { key: 'overview', label: 'Overview', icon: Eye },
                  { key: 'delivery', label: `Delivery (${(selected.deliverables || []).length})`, icon: Image },
                  { key: 'resources', label: `Resources (${(selected.resourceFiles || []).length})`, icon: Lock },
                  { key: 'payments', label: `Payments (${selPayments.length})`, icon: CreditCard },
                  { key: 'notes', label: 'Notes', icon: StickyNote },
                ].map(t => (
                  <button key={t.key} onClick={() => setTab(t.key)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px cursor-pointer transition-colors whitespace-nowrap ${tab === t.key ? 'border-khray text-khray-light' : 'border-transparent text-gray-600 hover:text-gray-300'}`}>
                    <t.icon size={14} /> {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Details</h3>
                    <div className="space-y-3">
                      {[
                        { l: 'Service', v: selected.serviceType || '—', icon: Palette },
                        { l: 'Start Date', v: formatDate(selected.startDate), icon: CalendarDays },
                        { l: 'Deadline', v: formatDate(selected.deadline), icon: Clock },
                        { l: 'Completed', v: formatDate(selected.completedDate), icon: Check },
                        { l: 'Revisions', v: selected.revisions || 0, icon: RotateCcw },
                      ].map(r => (
                        <div key={r.l} className="flex items-center justify-between py-2 border-b border-dark-600/20 last:border-0">
                          <span className="text-xs text-gray-500 flex items-center gap-1.5"><r.icon size={12} /> {r.l}</span>
                          <span className="text-sm text-gray-300">{r.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* Final Delivery preview in overview */}
                    {(selected.deliverables || []).length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5"><Image size={12} /> Final Delivery</h3>
                        <div className="rounded-xl overflow-hidden bg-dark-800/50">
                          {(() => {
                            const mainImg = (selected.deliverables || []).find(d => d.type?.startsWith('image/'))
                            return mainImg ? (
                              <img src={mainImg.url} alt={mainImg.name} className="w-full aspect-video object-cover" />
                            ) : null
                          })()}
                        </div>
                      </div>
                    )}

                    {selected.resources && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5"><Wrench size={12} /> Tools Used</h3>
                        <div className="flex flex-wrap gap-2">
                          {selected.resources.split(',').map((r, i) => (
                            <span key={i} className="px-3 py-1.5 bg-dark-700/50 rounded-lg text-sm text-gray-300">{r.trim()}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selected.tags && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5"><Tag size={12} /> Tags</h3>
                        <div className="flex flex-wrap gap-2">
                          {selected.tags.split(',').filter(Boolean).map((t, i) => (
                            <span key={i} className="px-3 py-1 bg-khray/10 rounded-full text-xs font-medium text-khray-light">{t.trim()}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── Final Delivery Tab ── */}
              {tab === 'delivery' && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-sm text-gray-400">Final deliverables sent to the client</p>
                      <p className="text-[11px] text-gray-600 mt-0.5">These are displayed as the project thumbnail</p>
                    </div>
                    <button onClick={() => deliveryRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 bg-khray text-white rounded-xl text-sm font-semibold hover:bg-khray-dark cursor-pointer transition-colors">
                      <Upload size={14} /> Add Delivery
                    </button>
                    <input ref={deliveryRef} type="file" multiple accept="image/*,.pdf,.ai,.psd,.svg,.eps" className="hidden" onChange={handleDeliveryAttach} />
                  </div>

                  {(selected.deliverables || []).length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-dark-600/40 rounded-xl">
                      <Image size={36} className="mx-auto text-gray-600 mb-3" />
                      <p className="text-gray-500 text-sm">No final deliveries yet</p>
                      <button onClick={() => deliveryRef.current?.click()} className="mt-2 text-sm text-khray hover:underline cursor-pointer">Upload delivery</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Main preview — 16:9 */}
                      {(() => {
                        const mainImg = (selected.deliverables || []).find(d => d.type?.startsWith('image/'))
                        return mainImg ? (
                          <div className="rounded-xl overflow-hidden bg-dark-800 border border-dark-600/30">
                            <img src={mainImg.url} alt={mainImg.name} className="w-full aspect-video object-contain bg-dark-950" />
                          </div>
                        ) : null
                      })()}

                      {/* All deliverables grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {(selected.deliverables || []).map(d => (
                          <div key={d.id} className="group/file relative rounded-xl overflow-hidden bg-dark-800/50">
                            {d.type?.startsWith('image/') ? (
                              <div className="aspect-video bg-dark-950">
                                <img src={d.url} alt={d.name} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="aspect-video flex items-center justify-center bg-dark-800">
                                <FileText size={28} className="text-gray-500" />
                              </div>
                            )}
                            <div className="p-2.5">
                              <p className="text-xs text-gray-300 truncate">{d.name}</p>
                              <p className="text-[10px] text-gray-600">{formatDate(d.addedAt)}</p>
                            </div>
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/file:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <a href={d.url} download={d.name} target="_blank" rel="noopener noreferrer" className="p-2 bg-dark-700 rounded-lg text-gray-300 hover:text-white cursor-pointer"><Download size={16} /></a>
                              <button onClick={() => removeDeliverable(d.id)} className="p-2 bg-dark-700 rounded-lg text-red-400 hover:text-red-300 cursor-pointer"><Trash2 size={16} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Resources Tab (Private) ── */}
              {tab === 'resources' && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <Lock size={13} className="text-amber-500" />
                        <p className="text-sm text-gray-400">Private resources — only visible to you</p>
                      </div>
                      <p className="text-[11px] text-gray-600 mt-0.5">References, mockups, PSD files, assets, etc.</p>
                    </div>
                    <button onClick={() => resourceRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 bg-dark-700 text-gray-300 rounded-xl text-sm font-semibold hover:bg-dark-600 cursor-pointer transition-colors border border-dark-600/50">
                      <Upload size={14} /> Add Resource
                    </button>
                    <input ref={resourceRef} type="file" multiple accept="image/*,.pdf,.ai,.psd,.svg,.eps,.zip,.rar" className="hidden" onChange={handleResourceAttach} />
                  </div>

                  {(selected.resourceFiles || []).length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-dark-600/40 rounded-xl">
                      <Lock size={36} className="mx-auto text-gray-600 mb-3" />
                      <p className="text-gray-500 text-sm">No resources yet</p>
                      <button onClick={() => resourceRef.current?.click()} className="mt-2 text-sm text-khray hover:underline cursor-pointer">Upload resource</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {(selected.resourceFiles || []).map(r => (
                        <div key={r.id} className="group/res relative rounded-xl overflow-hidden bg-dark-800/50 border border-dark-600/20">
                          {r.type?.startsWith('image/') ? (
                            <div className="aspect-video bg-dark-950">
                              <img src={r.url} alt={r.name} className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="aspect-video flex items-center justify-center bg-dark-800">
                              <FileText size={28} className="text-gray-500" />
                            </div>
                          )}
                          <div className="p-2.5">
                            <p className="text-xs text-gray-300 truncate">{r.name}</p>
                            <p className="text-[10px] text-gray-600">{formatDate(r.addedAt)}</p>
                          </div>
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/res:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <a href={r.url} download={r.name} target="_blank" rel="noopener noreferrer" className="p-2 bg-dark-700 rounded-lg text-gray-300 hover:text-white cursor-pointer"><Download size={16} /></a>
                            <button onClick={() => removeResource(r.id)} className="p-2 bg-dark-700 rounded-lg text-red-400 hover:text-red-300 cursor-pointer"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'payments' && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <p className="text-sm text-gray-500">{selRemaining > 0 ? `${formatCurrency(selRemaining)} remaining` : 'Fully paid ✓'}</p>
                    {selRemaining > 0 && (
                      <button onClick={openPay}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 cursor-pointer transition-colors">
                        <IndianRupee size={14} /> Record Payment
                      </button>
                    )}
                  </div>

                  {selPayments.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-dark-600/40 rounded-xl">
                      <CreditCard size={36} className="mx-auto text-gray-600 mb-3" />
                      <p className="text-gray-500 text-sm">No payments recorded</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...selPayments].sort((a, b) => new Date(b.date) - new Date(a.date)).map(pay => (
                        <div key={pay.id} className="rounded-xl p-4 flex items-center justify-between bg-dark-800/40">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                              <IndianRupee size={18} className="text-emerald-400" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-200">{formatCurrency(pay.amount)}</p>
                              <p className="text-xs text-gray-500">{pay.method} · {formatDate(pay.date)}</p>
                            </div>
                          </div>
                          {pay.note && <p className="text-xs text-gray-500 italic max-w-[200px] truncate">{pay.note}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'notes' && (
                <div>
                  <textarea
                    value={selected.notes || ''}
                    onChange={e => {
                      const notes = e.target.value
                      debouncedSaveNotes(selected.id, notes)
                      setSelected(prev => ({ ...prev, notes }))
                    }}
                    rows={10}
                    className="w-full px-4 py-3 bg-dark-800/40 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-khray/30 resize-none leading-relaxed placeholder:text-gray-600"
                    placeholder="Write notes about this project..."
                  />
                  <p className="text-[11px] text-gray-600 mt-2">Auto-saved as you type</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Payment Modal ─── */}
      {showPayModal && (
        <Modal title="Record Payment" onClose={() => setShowPayModal(false)}>
          <div className="space-y-4">
            <div className="rounded-xl p-3 flex items-center justify-between text-sm bg-dark-700/50">
              <span className="text-gray-500">Remaining</span>
              <span className="font-bold text-khray-light">{formatCurrency(selRemaining)}</span>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Amount (₹)</label>
              <input type="number" value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" placeholder="0" max={selRemaining} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Method</label>
                <select value={payForm.method} onChange={e => setPayForm(f => ({ ...f, method: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm cursor-pointer focus:outline-none focus:border-khray/50">
                  {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Date</label>
                <input type="date" value={payForm.date} onChange={e => setPayForm(f => ({ ...f, date: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Note (optional)</label>
              <input value={payForm.note} onChange={e => setPayForm(f => ({ ...f, note: e.target.value }))}
                className="w-full px-3 py-2.5 bg-dark-700/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 placeholder:text-gray-600" placeholder="e.g. Advance payment" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowPayModal(false)} className="px-4 py-2 text-sm rounded-xl hover:bg-dark-600/50 text-gray-400 cursor-pointer">Cancel</button>
              <button onClick={savePay} className="px-5 py-2.5 text-sm bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 cursor-pointer font-semibold">Record Payment</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
