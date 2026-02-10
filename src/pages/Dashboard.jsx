import { useStore } from '../store'
import { formatCurrency, formatDate } from '../utils'
import { IndianRupee, Clock, FolderKanban, Users, Plus, AlertTriangle, CalendarDays, AlertCircle } from 'lucide-react'

export default function Dashboard({ openNewOrder }) {
  const { clients, projects, payments } = useStore()

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const monthEarnings = payments
    .filter(p => { const d = new Date(p.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() })
    .reduce((s, p) => s + Number(p.amount), 0)

  let totalPending = 0
  projects.forEach(proj => {
    const paid = payments.filter(p => p.projectId === proj.id).reduce((s, p) => s + Number(p.amount), 0)
    const rem = Number(proj.price) - paid
    if (rem > 0 && proj.status !== 'Paid') totalPending += rem
  })

  const activeCount = projects.filter(p => p.status === 'In Progress' || p.status === 'Inquiry').length

  // ── Deadline alerts ──
  const activeProjects = projects.filter(p => !['Paid', 'Completed', 'Cancelled', 'Delivered'].includes(p.status))
  const deadlineAlerts = activeProjects
    .filter(p => p.deadline)
    .map(p => {
      const dl = new Date(p.deadline)
      const dlDate = new Date(dl.getFullYear(), dl.getMonth(), dl.getDate())
      const diffDays = Math.ceil((dlDate - today) / (1000 * 60 * 60 * 24))
      let urgency = 'normal'
      if (diffDays < 0) urgency = 'overdue'
      else if (diffDays === 0) urgency = 'today'
      else if (diffDays <= 7) urgency = 'week'
      return { ...p, diffDays, urgency, clientName: clients.find(c => c.id === p.clientId)?.name || 'Unknown' }
    })
    .filter(p => p.urgency !== 'normal')
    .sort((a, b) => a.diffDays - b.diffDays)

  const stats = [
    { label: 'This Month', value: formatCurrency(monthEarnings), icon: IndianRupee, color: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Pending', value: formatCurrency(totalPending), icon: Clock, color: 'text-amber-400 bg-amber-500/10' },
    { label: 'Active Projects', value: activeCount, icon: FolderKanban, color: 'text-blue-400 bg-blue-500/10' },
    { label: 'Total Clients', value: clients.length, icon: Users, color: 'text-khray-light bg-khray/10' },
  ]

  const recent = [...projects].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5)
  const pending = projects.filter(proj => {
    const paid = payments.filter(p => p.projectId === proj.id).reduce((s, p) => s + Number(p.amount), 0)
    return Number(proj.price) - paid > 0 && proj.status !== 'Paid'
  }).slice(0, 5)

  const statusColors = {
    'Inquiry': 'bg-blue-500/15 text-blue-400',
    'In Progress': 'bg-amber-500/15 text-amber-400',
    'Delivered': 'bg-purple-500/15 text-purple-400',
    'Completed': 'bg-teal-500/15 text-teal-400',
    'Paid': 'bg-emerald-500/15 text-emerald-400',
    'Pending Payment': 'bg-red-500/15 text-red-400',
    'Cancelled': 'bg-gray-500/15 text-gray-400',
  }

  return (
    <div>
      {/* Header with New Order */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, Mansoor 👋</p>
        </div>
        <button onClick={() => openNewOrder()} className="flex items-center gap-2 px-5 py-2.5 bg-khray text-white rounded-xl text-sm font-semibold hover:bg-khray-dark transition-all cursor-pointer">
          <Plus size={18} /> New Order
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        {stats.map(s => (
          <div key={s.label} className="bg-dark-800/50 rounded-2xl p-6 flex items-center gap-4 hover:bg-dark-800 transition-all duration-200">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.color}`}>
              <s.icon size={22} />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-gray-600">{s.label}</p>
              <p className="text-xl font-bold mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Deadline Alerts */}
      {deadlineAlerts.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={15} className="text-amber-400" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Deadline Alerts</h2>
          </div>
          <div className="space-y-2">
            {deadlineAlerts.map(p => {
              const urgencyStyles = {
                overdue: 'border-l-red-500 bg-red-500/5',
                today: 'border-l-amber-500 bg-amber-500/5',
                week: 'border-l-blue-500 bg-blue-500/5',
              }
              const urgencyLabels = {
                overdue: { text: `${Math.abs(p.diffDays)} day${Math.abs(p.diffDays) !== 1 ? 's' : ''} overdue`, color: 'text-red-400', icon: AlertCircle },
                today: { text: 'Due today', color: 'text-amber-400', icon: AlertTriangle },
                week: { text: `Due in ${p.diffDays} day${p.diffDays !== 1 ? 's' : ''}`, color: 'text-blue-400', icon: CalendarDays },
              }
              const info = urgencyLabels[p.urgency]
              const UrgIcon = info.icon
              return (
                <div key={p.id} className={`flex items-center justify-between p-4 rounded-xl border-l-[3px] ${urgencyStyles[p.urgency]} transition-colors`}>
                  <div className="flex items-center gap-3">
                    <UrgIcon size={16} className={info.color} />
                    <div>
                      <p className="font-medium text-sm text-gray-200">{p.name}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{p.clientName} · {formatDate(p.deadline)}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${info.color}`}>{info.text}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent */}
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Recent Projects</h2>
          {recent.length === 0
            ? <p className="text-gray-600 text-sm text-center py-10">No projects yet</p>
            : <div className="space-y-2">{recent.map(p => {
                const client = clients.find(c => c.id === p.clientId)
                return (
                  <div key={p.id} className="flex items-center justify-between p-4 bg-dark-800/40 rounded-xl hover:bg-dark-800/60 transition-colors">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{client?.name || 'Unknown'}{p.serviceType ? ` · ${p.serviceType}` : ''}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusColors[p.status] || ''}`}>{p.status}</span>
                  </div>
                )
              })}</div>
          }
        </div>

        {/* Pending */}
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Pending Payments</h2>
          {pending.length === 0
            ? <p className="text-gray-600 text-sm text-center py-10">All payments received! 🎉</p>
            : <div className="space-y-2">{pending.map(p => {
                const client = clients.find(c => c.id === p.clientId)
                const paid = payments.filter(pay => pay.projectId === p.id).reduce((s, pay) => s + Number(pay.amount), 0)
                const rem = Number(p.price) - paid
                return (
                  <div key={p.id} className="flex items-center justify-between p-4 bg-dark-800/40 rounded-xl hover:bg-dark-800/60 transition-colors">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{client?.name || 'Unknown'}</p>
                    </div>
                    <span className="text-khray-light font-bold text-sm">{formatCurrency(rem)}</span>
                  </div>
                )
              })}</div>
          }
        </div>
      </div>
    </div>
  )
}
