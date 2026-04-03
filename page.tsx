"use client"
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import { useRouter } from 'next/navigation'

export default function IncomingRequestsPage() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchRequests()
  }, [])

  async function fetchRequests() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return; }

    const { data, error } = await supabase
      .from('bookings')
      .select('*, cars(brand, model)') // Basit join
      .eq('host_id', user.id)
      .order('created_at', { ascending: false })

    if (error) console.error("Veri çekme hatası:", error.message)
    if (data) setRequests(data)
    setLoading(false)
  }

  async function updateStatus(id: string, newStatus: string) {
    const { error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', id)

    if (!error) {
      alert(`Talep ${newStatus === 'approved' ? 'onaylandı' : 'reddedildi'}!`)
      fetchRequests()
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-20 font-sans">
      <Navbar />
      <div className="max-w-4xl mx-auto mt-12 p-6">
        <h2 className="text-4xl font-black text-slate-900 mb-2">Gelen Talepler</h2>
        <p className="text-slate-500 font-bold mb-10 uppercase tracking-widest text-xs">Bekleyen Kiralama İstekleri</p>

        {loading ? (
          <div className="text-center py-20 font-bold text-slate-400 animate-pulse">Veriler yükleniyor...</div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req.id} className="bg-white p-6 rounded-4xl shadow-sm border border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl">📩</div>
                  <div>
                    <h4 className="font-black text-slate-900 uppercase text-sm">
                      {req.cars?.brand} {req.cars?.model}
                    </h4>
                    <p className="text-xs font-bold text-slate-400 italic">ID: {req.id.slice(0,8)}...</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {req.status === 'pending' ? (
                    <>
                      <button onClick={() => updateStatus(req.id, 'rejected')} className="px-4 py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest">Red</button>
                      <button onClick={() => updateStatus(req.id, 'approved')} className="px-4 py-2 bg-green-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Onayla</button>
                    </>
                  ) : (
                    <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-4 py-2 rounded-xl">{req.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-4xl border-2 border-dashed border-slate-200">
             <p className="text-slate-400 font-bold uppercase tracking-tighter">Henüz bir kiralama talebi gelmedi.</p>
          </div>
        )}
      </div>
    </main>
  )
}