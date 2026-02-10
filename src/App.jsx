import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { StoreProvider } from './store'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Projects from './pages/Projects'
import Receipts from './pages/Receipts'
import Services from './pages/Services'
import Analytics from './pages/Analytics'
import Login from './pages/Login'
import Toast from './components/Toast'
import LoadingScreen from './components/LoadingScreen'
import { Menu, Plus, LogOut, Loader2 } from 'lucide-react'
import logo from './assets/khrayDARK.png'

const PAGES = { dashboard: Dashboard, clients: Clients, projects: Projects, receipts: Receipts, services: Services, analytics: Analytics }

export default function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [projectClientFilter, setProjectClientFilter] = useState('')
  const [globalNewOrder, setGlobalNewOrder] = useState(false)
  const [prefilledClientId, setPrefilledClientId] = useState('')

  // Listen for auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setPage('dashboard')
  }

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const goToProjects = (clientId) => {
    setProjectClientFilter(clientId || '')
    setPage('projects')
  }

  const openNewOrder = (clientId) => {
    setPrefilledClientId(clientId || '')
    setPage('projects')
    setTimeout(() => setGlobalNewOrder(true), 50)
  }

  // Auth loading spinner
  if (authLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-khray" />
      </div>
    )
  }

  // Not logged in → show login
  if (!session) {
    return <Login onAuth={() => supabase.auth.getSession().then(({ data: { session: s } }) => setSession(s))} />
  }

  const PageComponent = PAGES[page]

  return (
    <StoreProvider>
      <div className="flex min-h-screen bg-dark-950">
        {/* Mobile header */}
        <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-dark-900/90 backdrop-blur-md flex items-center justify-between px-4 z-40">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-400 hover:text-khray transition-colors cursor-pointer">
              <Menu size={22} />
            </button>
            <img src={logo} alt="Khray" className="w-7 h-7 object-contain" />
            <span className="font-extrabold tracking-[4px] text-khray text-base">KHRAY</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openNewOrder()} className="flex items-center gap-1.5 px-3 py-1.5 bg-khray text-white rounded-lg text-xs font-semibold hover:bg-khray-dark transition-colors cursor-pointer">
              <Plus size={15} /> New Order
            </button>
            <button onClick={handleLogout} className="p-1.5 text-gray-500 hover:text-red-400 transition-colors cursor-pointer" title="Sign Out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <Sidebar page={page} setPage={(p) => { setPage(p); setSidebarOpen(false) }} open={sidebarOpen} onNewOrder={() => openNewOrder()} onLogout={handleLogout} />

        {/* Main */}
        <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
          <div className="p-5 sm:p-7 lg:p-10 max-w-7xl mx-auto">
            <PageComponent
              showToast={showToast}
              goToProjects={goToProjects}
              projectClientFilter={projectClientFilter}
              setProjectClientFilter={setProjectClientFilter}
              openNewOrder={openNewOrder}
              externalShowForm={globalNewOrder}
              setExternalShowForm={setGlobalNewOrder}
              prefilledClientId={prefilledClientId}
            />
          </div>
        </main>

        {toast && <Toast msg={toast.msg} type={toast.type} />}
        <LoadingScreen />
      </div>
    </StoreProvider>
  )
}
