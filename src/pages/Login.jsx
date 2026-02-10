import { useState } from 'react'
import { supabase } from '../supabase'
import { LogIn, Loader2, Eye, EyeOff, ShieldAlert } from 'lucide-react'
import logo from '../assets/khrayDARK.png'

const OWNER_EMAIL = import.meta.env.VITE_OWNER_EMAIL

export default function Login({ onAuth }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    // Lock to owner email only
    if (OWNER_EMAIL && email.trim().toLowerCase() !== OWNER_EMAIL.trim().toLowerCase()) {
      setError('Access denied. This app is private.')
      return
    }

    setLoading(true)

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    onAuth()
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <img src={logo} alt="Khray" className="w-16 h-16 object-contain mx-auto mb-4" />
          <h1 className="font-extrabold tracking-[6px] text-khray text-2xl">KHRAY</h1>
          <p className="text-gray-500 text-sm mt-2">Client Manager</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="bg-dark-900/60 rounded-2xl p-7 border border-dark-700/50">
          <h2 className="text-lg font-bold mb-6 text-center">Sign In</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center flex items-center justify-center gap-2">
              <ShieldAlert size={15} />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
                placeholder="you@example.com"
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-khray/50 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-khray/50 transition-colors pr-11"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors cursor-pointer">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 bg-khray text-white rounded-xl font-semibold hover:bg-khray-dark transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-gray-600 text-xs mt-6">🔒 Private access · Owner only</p>
      </div>
    </div>
  )
}
