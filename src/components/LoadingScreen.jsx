import { useStore } from '../store'
import { Loader2 } from 'lucide-react'

export default function LoadingScreen() {
  const { loading } = useStore()

  if (!loading) return null

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-[100] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={32} className="animate-spin text-khray" />
        <p className="text-sm text-gray-400">Loading your data…</p>
      </div>
    </div>
  )
}
