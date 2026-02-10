export function formatCurrency(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}

export function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function statusColor(status) {
  const map = {
    'Inquiry': 'bg-blue-500/15 text-blue-400',
    'In Progress': 'bg-amber-500/15 text-amber-400',
    'Delivered': 'bg-purple-500/15 text-purple-400',
    'Completed': 'bg-teal-500/15 text-teal-400',
    'Paid': 'bg-emerald-500/15 text-emerald-400',
    'Pending Payment': 'bg-red-500/15 text-red-400',
    'Cancelled': 'bg-gray-500/15 text-gray-400',
  }
  return map[status] || 'bg-gray-500/15 text-gray-400'
}

export const STATUSES = ['Inquiry', 'In Progress', 'Delivered', 'Completed', 'Paid', 'Pending Payment', 'Cancelled']
export const PAYMENT_METHODS = ['UPI', 'Cash', 'Bank Transfer', 'Google Pay', 'PhonePe', 'Paytm', 'Other']
