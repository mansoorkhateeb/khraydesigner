import { X } from 'lucide-react'

export default function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={onClose}>
      <div
        className={`bg-dark-850 border border-dark-600/40 rounded-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto p-6 shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-100">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-400 transition-colors cursor-pointer">
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
