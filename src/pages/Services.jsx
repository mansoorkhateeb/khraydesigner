import { useState } from 'react'
import { useStore } from '../store'
import { formatCurrency } from '../utils'
import Modal from '../components/Modal'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function Services({ showToast }) {
  const { services, addService, editService, deleteService } = useStore()
  const [modal, setModal] = useState(null)

  const handleSave = async (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const data = { name: fd.get('name').trim(), price: Number(fd.get('price') || 0), desc: fd.get('desc')?.trim() || '' }
    if (!data.name) return

    if (modal.mode === 'edit') {
      await editService(modal.data.id, data)
      showToast('Service updated!')
    } else {
      await addService(data)
      showToast('Service added!')
    }
    setModal(null)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this service template?')) return
    await deleteService(id)
    showToast('Service deleted', 'error')
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <h1 className="text-2xl font-bold">Service Templates</h1>
        <button onClick={() => setModal({ mode: 'add', data: {} })} className="flex items-center gap-2 px-5 py-2.5 bg-khray text-white rounded-xl font-semibold text-sm hover:bg-khray-dark transition-all cursor-pointer">
          <Plus size={18} /> Add Service
        </button>
      </div>

      {services.length === 0 ? (
        <p className="text-center text-gray-600 py-20">No service templates. Add one!</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map(s => (
            <div key={s.id} className="bg-dark-800/50 rounded-2xl p-5 hover:bg-dark-800 transition-all duration-200 group">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold">{s.name}</h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setModal({ mode: 'edit', data: s })} className="p-1.5 rounded-lg hover:bg-khray/10 text-gray-500 hover:text-khray-light transition-colors cursor-pointer"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"><Trash2 size={14} /></button>
                </div>
              </div>
              <p className="text-xl font-bold text-khray-light mb-1">{formatCurrency(s.price)}</p>
              {s.desc && <p className="text-sm text-gray-500">{s.desc}</p>}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.mode === 'edit' ? 'Edit Service' : 'Add Service'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Service Name *</label>
              <input name="name" defaultValue={modal.data.name || ''} required autoFocus placeholder="e.g., YouTube Thumbnail"
                className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Default Price (₹) *</label>
              <input name="price" type="number" min="0" defaultValue={modal.data.price || ''} required
                className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Description</label>
              <textarea name="desc" defaultValue={modal.data.desc || ''} rows={2} placeholder="Brief description"
                className="w-full bg-dark-700/60 border border-dark-600/50 rounded-xl px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-khray/50 transition-colors resize-none" />
            </div>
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
