"use client"
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface CarCardProps {
  car: any;
  onDelete: (id: string) => void;
}

export default function CarCard({ car, onDelete }: CarCardProps) {
  const [role, setRole] = useState('customer')
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUserId(user?.id || null)
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (profile) setRole(profile.role)
      }
    }
    checkRole()
  }, [])

  const handleBooking = async () => {
    if (!userId) {
      alert("Araç kiralamak için giriş yapmalısınız!")
      return
    }
    
    setLoading(true)
    const { error } = await supabase.from('bookings').insert([
      { 
        car_id: car.id, 
        customer_id: userId, 
        host_id: car.user_id, // KRİTİK: Aracın sahibini buraya mühürlüyoruz
        total_price: car.daily_price,
        status: 'pending'
      }
    ])

    if (!error) {
      alert("Kiralama talebiniz Eren Ş. (veya ilgili host) paneline iletildi! 🚀")
    } else {
      alert("Talep iletilemedi: " + error.message)
    }
    setLoading(false)
  }

  return (
    <div className="group bg-white rounded-4xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 flex flex-col h-full">
      <div className="h-52 bg-slate-200 overflow-hidden relative">
        <img src={car.image_url || 'https://via.placeholder.com/400x300?text=No+Image'} alt={car.model} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-black text-slate-900 shadow-sm uppercase">
          {car.year}
        </div>
      </div>

      <div className="p-6 flex flex-col grow">
        <h4 className="text-2xl font-black text-slate-900 leading-tight">{car.brand}</h4>
        <p className="text-lg font-bold text-slate-400 mb-6">{car.model}</p>
        
        <div className="flex justify-between items-end border-t pt-4 mt-auto">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Günlük Ücret</p>
            <p className="text-2xl font-black text-blue-600">{car.daily_price}₺</p>
          </div>
          <div className="px-3 py-1 bg-green-50 rounded-lg text-[10px] font-black uppercase text-green-600 border border-green-100">
            Müsait
          </div>
        </div>

        {userId === car.user_id ? (
          <button 
            onClick={() => onDelete(car.id)}
            className="mt-6 w-full py-3 text-[10px] font-black text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all uppercase tracking-[0.2em] border border-red-50"
          >
            İlanı Yönet / Kaldır
          </button>
        ) : (
          <button 
            onClick={handleBooking}
            disabled={loading}
            className="mt-6 w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg shadow-blue-100 active:scale-95 disabled:opacity-50"
          >
            {loading ? 'İletiliyor...' : 'Hemen Kirala ⚡'}
          </button>
        )}
      </div>
    </div>
  )
}