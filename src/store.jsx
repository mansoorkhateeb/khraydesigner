import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { supabase } from './supabase'

const StoreContext = createContext()

// ============ camelCase ↔ snake_case helpers ============

const camelToSnake = (str) => str.replace(/[A-Z]/g, l => '_' + l.toLowerCase())
const snakeToCamel = (str) => str.replace(/_([a-z])/g, (_, l) => l.toUpperCase())

function toSnake(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [camelToSnake(k), v]))
}

function toCamel(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [snakeToCamel(k), v]))
}

const toCamelArray = (arr) => (arr || []).map(toCamel)

// ============ Default services (seeded on first login) ============

const DEFAULT_SERVICES = [
  { name: 'YouTube Thumbnail', price: 500, desc: 'Custom thumbnail for YouTube' },
  { name: 'Logo Design', price: 2000, desc: 'Professional logo with concepts' },
  { name: 'Poster Design', price: 800, desc: 'Event or promo poster' },
  { name: 'Social Media Post', price: 300, desc: 'Instagram / Facebook post' },
  { name: 'Brand Identity', price: 5000, desc: 'Complete brand package' },
  { name: 'Banner Design', price: 600, desc: 'Web or print banner' },
]

// ============ Store Provider ============

export function StoreProvider({ children }) {
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])
  const [payments, setPayments] = useState([])
  const [receipts, setReceipts] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  // ---- Load all data on mount ----
  const fetchAll = useCallback(async () => {
    setLoading(true)
    const [c, p, pay, r, s] = await Promise.all([
      supabase.from('clients').select('*').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('payments').select('*').order('created_at', { ascending: false }),
      supabase.from('receipts').select('*').order('created_at', { ascending: false }),
      supabase.from('services').select('*'),
    ])

    setClients(toCamelArray(c.data))
    setProjects(toCamelArray(p.data))
    setPayments(toCamelArray(pay.data))
    setReceipts(toCamelArray(r.data))

    const svc = toCamelArray(s.data)
    if (svc.length === 0) {
      // Seed default services on first use
      const { data: seeded } = await supabase.from('services').insert(DEFAULT_SERVICES).select()
      setServices(toCamelArray(seeded))
    } else {
      setServices(svc)
    }

    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ============ Client CRUD ============

  const addClient = async (data) => {
    const row = toSnake(data)
    const { data: inserted, error } = await supabase.from('clients').insert(row).select().single()
    if (error) { console.error('addClient error', error); return null }
    const c = toCamel(inserted)
    setClients(prev => [c, ...prev])
    return c
  }

  const editClient = async (id, data) => {
    const row = toSnake(data)
    const { error } = await supabase.from('clients').update(row).eq('id', id)
    if (error) { console.error('editClient error', error); return }
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...data } : c))
  }

  const deleteClient = async (id) => {
    await supabase.from('clients').delete().eq('id', id)
    setClients(prev => prev.filter(c => c.id !== id))
    // cascade handles projects/payments in DB, sync local state too
    setProjects(prev => prev.filter(p => p.clientId !== id))
  }

  const getClient = (id) => clients.find(c => c.id === id)

  // ============ Project CRUD ============

  const addProject = async (data) => {
    const row = toSnake(data)
    const { data: inserted, error } = await supabase.from('projects').insert(row).select().single()
    if (error) { console.error('addProject error', error); return null }
    const p = toCamel(inserted)
    setProjects(prev => [p, ...prev])
    return p
  }

  const editProject = async (id, data) => {
    const row = toSnake(data)
    const { error } = await supabase.from('projects').update(row).eq('id', id)
    if (error) { console.error('editProject error', error); return }
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
  }

  const deleteProject = async (id) => {
    await supabase.from('projects').delete().eq('id', id)
    setProjects(prev => prev.filter(p => p.id !== id))
    setPayments(prev => prev.filter(p => p.projectId !== id))
  }

  const getProject = (id) => projects.find(p => p.id === id)

  // ============ Payments ============

  const addPayment = async (data) => {
    const row = toSnake(data)
    const { data: inserted, error } = await supabase.from('payments').insert(row).select().single()
    if (error) { console.error('addPayment error', error); return null }
    const p = toCamel(inserted)
    setPayments(prev => [p, ...prev])
    return p
  }

  const getProjectPayments = (projectId) => payments.filter(p => p.projectId === projectId)
  const getProjectPaid = (projectId) => payments.filter(p => p.projectId === projectId).reduce((s, p) => s + Number(p.amount), 0)

  // ============ Receipts ============

  const addReceipt = async (data) => {
    // Get next receipt number via RPC
    const { data: num, error: rpcErr } = await supabase.rpc('next_receipt_number')
    if (rpcErr) { console.error('receipt counter error', rpcErr); return null }

    const row = { ...toSnake(data), receipt_number: num }
    const { data: inserted, error } = await supabase.from('receipts').insert(row).select().single()
    if (error) { console.error('addReceipt error', error); return null }
    const r = toCamel(inserted)
    setReceipts(prev => [r, ...prev])
    return r
  }

  // ============ Services ============

  const addService = async (data) => {
    const { data: inserted, error } = await supabase.from('services').insert(toSnake(data)).select().single()
    if (error) { console.error('addService error', error); return }
    setServices(prev => [...prev, toCamel(inserted)])
  }

  const editService = async (id, data) => {
    const { error } = await supabase.from('services').update(toSnake(data)).eq('id', id)
    if (error) { console.error('editService error', error); return }
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
  }

  const deleteService = async (id) => {
    await supabase.from('services').delete().eq('id', id)
    setServices(prev => prev.filter(s => s.id !== id))
  }

  // ============ File Storage (Supabase Storage) ============

  const uploadFile = async (projectId, file, folder = 'deliverables') => {
    const ext = file.name.split('.').pop()
    const path = `${projectId}/${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error } = await supabase.storage.from('project-files').upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
    })
    if (error) { console.error('upload error', error); return null }

    const { data: urlData } = supabase.storage.from('project-files').getPublicUrl(path)

    return {
      id: Date.now() + Math.random(),
      name: file.name,
      type: file.type,
      size: file.size,
      storagePath: path,
      url: urlData.publicUrl,
      addedAt: Date.now(),
    }
  }

  const deleteFile = async (storagePath) => {
    if (!storagePath) return
    const { error } = await supabase.storage.from('project-files').remove([storagePath])
    if (error) console.error('delete file error', error)
  }

  return (
    <StoreContext.Provider value={{
      clients, projects, payments, receipts, services, loading, refetch: fetchAll,
      addClient, editClient, deleteClient, getClient,
      addProject, editProject, deleteProject, getProject,
      addPayment, getProjectPayments, getProjectPaid,
      addReceipt,
      addService, editService, deleteService,
      uploadFile, deleteFile,
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
