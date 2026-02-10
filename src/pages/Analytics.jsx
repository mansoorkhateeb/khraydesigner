import { useMemo } from 'react'
import { useStore } from '../store'
import { formatCurrency } from '../utils'
import { TrendingUp, Crown, Star, BarChart3, ArrowUpRight, ArrowDownRight, Minus, Users, Zap } from 'lucide-react'

/* ── Mini bar chart component (no deps needed) ── */
function BarChart({ data, maxVal }) {
  if (!data.length) return null
  const max = maxVal || Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1.5 h-40">
      {data.map((d, i) => {
        const pct = Math.max(2, (d.value / max) * 100)
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
            <span className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity font-mono">
              {formatCurrency(d.value)}
            </span>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-khray-dark to-khray transition-all duration-500 hover:from-khray to-khray-light cursor-default min-h-[3px]"
              style={{ height: `${pct}%` }}
            />
            <span className="text-[10px] text-gray-600 whitespace-nowrap">{d.label}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function Analytics() {
  const { clients, projects, payments, services } = useStore()

  const data = useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    // ── Monthly earnings (last 6 months) ──
    const monthlyEarnings = []
    for (let i = 5; i >= 0; i--) {
      const m = new Date(currentYear, currentMonth - i, 1)
      const month = m.getMonth()
      const year = m.getFullYear()
      const total = payments
        .filter(p => { const d = new Date(p.date); return d.getMonth() === month && d.getFullYear() === year })
        .reduce((s, p) => s + Number(p.amount), 0)
      monthlyEarnings.push({
        label: m.toLocaleDateString('en-IN', { month: 'short' }),
        value: total,
        month, year,
      })
    }

    // This month vs last month
    const thisMonth = monthlyEarnings[5]?.value || 0
    const lastMonth = monthlyEarnings[4]?.value || 0
    const monthChange = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth * 100) : (thisMonth > 0 ? 100 : 0)

    // Total all-time earnings
    const totalEarnings = payments.reduce((s, p) => s + Number(p.amount), 0)

    // ── Top clients by revenue ──
    const clientRevenue = {}
    payments.forEach(p => {
      const proj = projects.find(pr => pr.id === p.projectId)
      if (proj) {
        clientRevenue[proj.clientId] = (clientRevenue[proj.clientId] || 0) + Number(p.amount)
      }
    })
    const topClients = Object.entries(clientRevenue)
      .map(([id, rev]) => {
        const c = clients.find(cl => cl.id === id)
        const projCount = projects.filter(pr => pr.clientId === id).length
        return { name: c?.name || 'Unknown', revenue: rev, projects: projCount }
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // ── Most popular services ──
    const serviceCounts = {}
    const serviceRevenue = {}
    projects.forEach(p => {
      if (p.serviceType) {
        serviceCounts[p.serviceType] = (serviceCounts[p.serviceType] || 0) + 1
        serviceRevenue[p.serviceType] = (serviceRevenue[p.serviceType] || 0) + Number(p.price || 0)
      }
    })
    const popularServices = Object.entries(serviceCounts)
      .map(([name, count]) => ({
        name,
        count,
        totalRevenue: serviceRevenue[name] || 0,
        avgPrice: Math.round((serviceRevenue[name] || 0) / count),
      }))
      .sort((a, b) => b.count - a.count)

    // ── Pricing intelligence ──
    const pricingData = services.map(svc => {
      const relatedProjects = projects.filter(p => p.serviceType === svc.name)
      if (relatedProjects.length === 0) return { ...svc, avgActual: 0, projectCount: 0, trend: 'none', suggestion: null }

      const prices = relatedProjects.map(p => Number(p.price) / (p.quantity || 1))
      const avgActual = Math.round(prices.reduce((s, p) => s + p, 0) / prices.length)

      // Trend: compare recent projects to older ones
      const sorted = [...relatedProjects].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      let trend = 'stable'
      if (sorted.length >= 3) {
        const halfIdx = Math.floor(sorted.length / 2)
        const olderAvg = sorted.slice(0, halfIdx).reduce((s, p) => s + Number(p.price) / (p.quantity || 1), 0) / halfIdx
        const newerAvg = sorted.slice(halfIdx).reduce((s, p) => s + Number(p.price) / (p.quantity || 1), 0) / (sorted.length - halfIdx)
        if (newerAvg > olderAvg * 1.1) trend = 'up'
        else if (newerAvg < olderAvg * 0.9) trend = 'down'
      }

      // Suggestion
      let suggestion = null
      if (relatedProjects.length >= 3 && avgActual >= svc.price && trend !== 'down') {
        const newPrice = Math.round(avgActual * 1.15 / 50) * 50 // Round to nearest 50
        if (newPrice > svc.price) {
          suggestion = newPrice
        }
      }

      return { ...svc, avgActual, projectCount: relatedProjects.length, trend, suggestion }
    }).filter(s => s.projectCount > 0)

    // ── Summary stats ──
    const totalProjects = projects.length
    const completedProjects = projects.filter(p => p.status === 'Completed' || p.status === 'Paid' || p.status === 'Delivered').length
    const avgProjectValue = totalProjects > 0 ? Math.round(projects.reduce((s, p) => s + Number(p.price || 0), 0) / totalProjects) : 0

    return {
      monthlyEarnings, thisMonth, lastMonth, monthChange, totalEarnings,
      topClients, popularServices, pricingData,
      totalProjects, completedProjects, avgProjectValue,
    }
  }, [clients, projects, payments, services])

  const TrendIcon = data.monthChange > 0 ? ArrowUpRight : data.monthChange < 0 ? ArrowDownRight : Minus
  const trendColor = data.monthChange > 0 ? 'text-emerald-400' : data.monthChange < 0 ? 'text-red-400' : 'text-gray-500'

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Your business at a glance</p>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        <div className="bg-dark-800/50 rounded-2xl p-6">
          <p className="text-[11px] uppercase tracking-widest text-gray-600 mb-1">Total Earned</p>
          <p className="text-2xl font-bold text-emerald-400">{formatCurrency(data.totalEarnings)}</p>
          <p className="text-xs text-gray-600 mt-1">{data.totalProjects} projects · {data.completedProjects} completed</p>
        </div>
        <div className="bg-dark-800/50 rounded-2xl p-6">
          <p className="text-[11px] uppercase tracking-widest text-gray-600 mb-1">This Month</p>
          <div className="flex items-center gap-3">
            <p className="text-2xl font-bold text-khray-light">{formatCurrency(data.thisMonth)}</p>
            <span className={`flex items-center gap-0.5 text-xs font-semibold ${trendColor}`}>
              <TrendIcon size={14} />{Math.abs(Math.round(data.monthChange))}%
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">vs {formatCurrency(data.lastMonth)} last month</p>
        </div>
        <div className="bg-dark-800/50 rounded-2xl p-6">
          <p className="text-[11px] uppercase tracking-widest text-gray-600 mb-1">Avg. Project Value</p>
          <p className="text-2xl font-bold">{formatCurrency(data.avgProjectValue)}</p>
          <p className="text-xs text-gray-600 mt-1">across all services</p>
        </div>
      </div>

      {/* ── Monthly Earnings Chart ── */}
      <div className="bg-dark-800/50 rounded-2xl p-6 mb-10">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 size={16} className="text-khray" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Monthly Earnings (Last 6 Months)</h2>
        </div>
        {data.monthlyEarnings.some(m => m.value > 0) ? (
          <BarChart data={data.monthlyEarnings} />
        ) : (
          <p className="text-center text-gray-600 py-10 text-sm">No earnings data yet. Record payments to see your chart!</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* ── Top Clients ── */}
        <div className="bg-dark-800/50 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Crown size={16} className="text-amber-400" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Top Clients by Revenue</h2>
          </div>
          {data.topClients.length === 0 ? (
            <p className="text-center text-gray-600 py-8 text-sm">No client data yet</p>
          ) : (
            <div className="space-y-3">
              {data.topClients.map((c, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-dark-800/40 hover:bg-dark-800/60 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-500/15 text-amber-400' : i === 1 ? 'bg-gray-400/15 text-gray-400' : i === 2 ? 'bg-orange-500/15 text-orange-400' : 'bg-dark-600/50 text-gray-500'}`}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-200">{c.name}</p>
                      <p className="text-[11px] text-gray-600">{c.projects} project{c.projects !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-khray-light">{formatCurrency(c.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Popular Services ── */}
        <div className="bg-dark-800/50 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Star size={16} className="text-khray" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Most Popular Services</h2>
          </div>
          {data.popularServices.length === 0 ? (
            <p className="text-center text-gray-600 py-8 text-sm">No service data yet</p>
          ) : (
            <div className="space-y-3">
              {data.popularServices.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-dark-800/40 hover:bg-dark-800/60 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-200">{s.name}</p>
                    <p className="text-[11px] text-gray-600">{s.count} order{s.count !== 1 ? 's' : ''} · avg {formatCurrency(s.avgPrice)}</p>
                  </div>
                  <span className="text-sm font-bold text-emerald-400">{formatCurrency(s.totalRevenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Pricing Intelligence ── */}
      <div className="bg-dark-800/50 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-2">
          <Zap size={16} className="text-amber-400" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Pricing Intelligence</h2>
        </div>
        <p className="text-xs text-gray-600 mb-5">Based on your actual project pricing vs your template rates</p>

        {data.pricingData.length === 0 ? (
          <p className="text-center text-gray-600 py-8 text-sm">Complete a few projects to unlock pricing insights</p>
        ) : (
          <div className="space-y-3">
            {data.pricingData.map((s, i) => {
              const trendIcon = s.trend === 'up' ? ArrowUpRight : s.trend === 'down' ? ArrowDownRight : Minus
              const trendClr = s.trend === 'up' ? 'text-emerald-400' : s.trend === 'down' ? 'text-red-400' : 'text-gray-500'
              const TIcon = trendIcon
              return (
                <div key={i} className="p-4 rounded-xl bg-dark-800/40 hover:bg-dark-800/60 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-200">{s.name}</p>
                      <span className={`flex items-center gap-0.5 text-[10px] font-semibold ${trendClr}`}>
                        <TIcon size={11} /> {s.trend}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-600">{s.projectCount} project{s.projectCount !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-gray-600 text-xs">Template: </span>
                      <span className="text-gray-400">{formatCurrency(s.price)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 text-xs">Avg. Actual: </span>
                      <span className={s.avgActual > s.price ? 'text-emerald-400 font-semibold' : 'text-gray-400'}>{formatCurrency(s.avgActual)}</span>
                    </div>
                    {s.suggestion && (
                      <div className="ml-auto px-3 py-1 bg-amber-500/10 rounded-lg border border-amber-500/20">
                        <span className="text-xs text-amber-400 font-medium">💡 Consider raising to {formatCurrency(s.suggestion)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
