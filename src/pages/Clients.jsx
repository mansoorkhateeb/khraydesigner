import { useState } from 'react'
import { useStore } from '../store'
import Modal from '../components/Modal'
import { Plus, Search, Pencil, Trash2, Phone, Mail, AtSign, FolderKanban, ChevronDown, ChevronUp, Repeat } from 'lucide-react'

export default function Clients({ showToast, goToProjects, openNewOrder }) {
  const { clients, projects, addClient, editClient, deleteClient } = useStore()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [expanded, setExpanded] = useState({})

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const handleSave = async (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const data = { name: fd.get('name').trim(), phone: fd.get('phone')?.trim() || '', email: fd.get('email')?.trim() || '', instagram: fd.get('instagram')?.trim() || '', whatsapp: fd.get('whatsapp')?.trim() || '', notes: fd.get('notes')?.trim() || '' }
    if (!data.name) return

    if (modal.mode === 'edit') {
      await editClient(modal.data.id, data)
      showToast('Client updated!')
    } else {
      await addClient(data)
      showToast('Client added!')
    }
    setModal(null)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this client and all their projects?')) return
    await deleteClient(id)
    showToast('Client deleted', 'error')
  }

  const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }))

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <h1 className="text-2xl font-bold">Clients</h1>
        <button onClick={() => setModal({ mode: 'add', data: {} })} className="flex items-center gap-2 px-5 py-2.5 bg-khray text-white rounded-xl font-semibold text-sm hover:bg-khray-dark transition-all cursor-pointer">
          <Plus size={18} /> Add Client
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="w-full pl-10 pr-4 py-2.5 bg-dark-800/60 border border-dark-600/50 rounded-xl text-sm focus:outline-none focus:border-khray/50 transition-colors placeholder:text-gray-600"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-600 py-20">{search ? 'No clients found' : 'No clients yet. Add your first one!'}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(c => {
            const pCount = projects.filter(p => p.clientId === c.id).length
            const isOpen = expanded[c.id]
            return (
              <div key={c.id} className="group bg-dark-800/50 rounded-2xl p-5 hover:bg-dark-800 transition-all duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-base">{c.name}</h3>
                    {pCount >= 2 && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 rounded-full text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                        <Repeat size={10} /> Returning
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setModal({ mode: 'edit', data: c })} className="p-1.5 rounded-lg hover:bg-khray/10 text-gray-500 hover:text-khray-light transition-colors cursor-pointer"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"><Trash2 size={14} /></button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-400">
                  {c.phone && <div className="flex items-center gap-2"><Phone size={13} className="text-gray-600" />{c.phone}</div>}
                  {c.email && <div className="flex items-center gap-2"><Mail size={13} className="text-gray-600" />{c.email}</div>}
                  {c.instagram && <div className="flex items-center gap-2"><AtSign size={13} className="text-gray-600" />{c.instagram}</div>}
                  <div className="flex items-center gap-2 cursor-pointer hover:text-khray-light transition-colors" onClick={() => goToProjects(c.id)}>
                    <FolderKanban size={13} className="text-gray-600" />
                    {pCount} project{pCount !== 1 ? 's' : ''}
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-dark-600/20">
                  <button onClick={() => openNewOrder(c.id)}
                    className="flex items-center gap-1.5 text-xs text-khray hover:text-khray-light transition-colors cursor-pointer font-medium">
                    <Plus size={13} /> New Order
                  </button>

                  {(c.notes || c.whatsapp) && (
                    <button onClick={() => toggleExpand(c.id)} className="text-xs text-gray-600 hover:text-gray-400 flex items-center gap-1 transition-colors cursor-pointer">
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      {isOpen ? 'Less' : 'More'}
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="mt-3 text-xs text-gray-500 space-y-1">
                    {c.whatsapp && <p>WhatsApp: {c.whatsapp}</p>}
                    {c.notes && <p className="italic">{c.notes}</p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Modal title={modal.mode === 'edit' ? 'Edit Client' : 'Add Client'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Name *</label>
              <input name="name" defaultValue={modal.data.name || ''} required autoFocus
                className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
            </div>

            <details className="group">
              <summary className="text-xs text-gray-500 cursor-pointer hover:text-khray-light transition-colors select-none">
                + Optional details
              </summary>
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Phone</label>
                    <input name="phone" defaultValue={modal.data.phone || ''} className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Email</label>
                    <input name="email" type="email" defaultValue={modal.data.email || ''} className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Instagram</label>
                    <input name="instagram" defaultValue={modal.data.instagram || ''} placeholder="@handle" className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">WhatsApp</label>
                    <input name="whatsapp" defaultValue={modal.data.whatsapp || ''} className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Notes</label>
                  <textarea name="notes" defaultValue={modal.data.notes || ''} rows={2} className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors resize-none" />
                </div>
              </div>
            </details>

            <div className="flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-gray-400 rounded-xl hover:bg-dark-600/50 transition-colors cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2.5 bg-khray text-white rounded-xl text-sm font-semibold hover:bg-khray-dark transition-all cursor-pointer">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
