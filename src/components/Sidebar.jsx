import { LayoutDashboard, Users, FolderKanban, Receipt, Tags, Plus, BarChart3, LogOut } from 'lucide-react'
import logo from '../assets/khrayDARK.png'

const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'clients', label: 'Clients', icon: Users },
  { key: 'projects', label: 'Projects', icon: FolderKanban },
  { key: 'receipts', label: 'Receipts', icon: Receipt },
  { key: 'services', label: 'Services', icon: Tags },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export default function Sidebar({ page, setPage, open, onNewOrder, onLogout }) {
  return (
    <aside className={`fixed top-0 left-0 w-64 h-screen bg-dark-900 flex flex-col z-50 transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      {/* Brand */}
      <div className="px-6 pt-7 pb-6 flex flex-col items-center">
        <img src={logo} alt="Khray" className="w-14 h-14 object-contain drop-shadow-[0_0_10px_rgba(168,85,247,0.25)]" />
        <span className="mt-2 text-lg font-extrabold tracking-[6px] text-khray">KHRAY</span>
        <span className="text-[10px] tracking-[3px] text-gray-600 uppercase mt-0.5">Client Manager</span>
      </div>

      {/* New Order button */}
      <div className="px-4 mb-4">
        <button onClick={onNewOrder}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-khray text-white rounded-xl text-sm font-semibold hover:bg-khray-dark transition-all cursor-pointer">
          <Plus size={17} /> New Order
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 flex flex-col gap-0.5">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              page === key
                ? 'bg-khray/15 text-khray-light'
                : 'text-gray-500 hover:text-gray-300 hover:bg-dark-800/50'
            }`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-dark-700/50 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-300">Mansoor <span className="text-khray">"Khray"</span></p>
          <p className="text-xs text-gray-600">Graphic Designer</p>
        </div>
        <button onClick={onLogout} className="p-2 text-gray-600 hover:text-red-400 rounded-lg hover:bg-dark-800/50 transition-all cursor-pointer" title="Sign Out">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )
}
