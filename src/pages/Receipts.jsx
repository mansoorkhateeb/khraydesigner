import { useStore } from '../store'
import { formatCurrency, formatDate } from '../utils'
import { generateReceiptPDF } from '../receiptPdf'
import { Download, Tags, CalendarDays, CreditCard, AlertCircle } from 'lucide-react'

export default function Receipts({ showToast }) {
  const { receipts } = useStore()
  const sorted = [...receipts].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const handleDownload = (r) => {
    generateReceiptPDF(r)
    showToast('Receipt PDF downloaded!')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Receipts</h1>

      {sorted.length === 0 ? (
        <p className="text-center text-gray-600 py-20">No receipts yet. Record a payment to generate one!</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map(r => (
            <div key={r.id} className="bg-dark-800/50 rounded-2xl p-5 hover:bg-dark-800 transition-all duration-200">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-500 font-mono tracking-wider">KHRAY-{String(r.receiptNumber).padStart(4, '0')}</p>
                  <h3 className="font-semibold mt-1">{r.clientName}</h3>
                </div>
                <button onClick={() => handleDownload(r)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-khray text-white rounded-xl text-xs font-semibold hover:bg-khray-dark transition-all cursor-pointer">
                    <Download size={14} /> PDF
                  </button>
              </div>

              <p className="text-2xl font-bold text-khray-light mb-3">{formatCurrency(r.amountPaid)}</p>

              <div className="space-y-1.5 text-sm text-gray-400">
                <div className="flex items-center gap-2"><Tags size={14} className="text-gray-500" />{r.serviceType}</div>
                <div className="flex items-center gap-2"><CalendarDays size={14} className="text-gray-500" />{formatDate(r.date)}</div>
                <div className="flex items-center gap-2"><CreditCard size={14} className="text-gray-500" />{r.paymentMethod}</div>
                {r.remaining > 0 && (
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle size={14} />Balance: {formatCurrency(r.remaining)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
