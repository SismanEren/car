"use client"
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const getData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      setUser(authUser)

      if (authUser) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('first_name, last_name, role')
          .eq('id', authUser.id)
          .single()
        
        setProfile(profileData)
      }
    }
    getData()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session) {
        setProfile(null)
        setIsMenuOpen(false)
      } else {
        getData()
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsMenuOpen(false)
    router.push('/')
    router.refresh()
  }

  const displayName = profile?.first_name 
    ? `${profile.first_name} ${profile.last_name?.charAt(0)}.` 
    : user?.email?.split('@')[0]

  return (
    <nav className="bg-white border-b p-4 flex justify-between items-center px-8 sticky top-0 z-50 shadow-sm font-sans">
      <Link href="/">
        <h1 className="text-2xl font-black text-blue-600 italic tracking-tighter cursor-pointer hover:opacity-80 transition">
          VibeRent
        </h1>
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-1 pr-4 rounded-full hover:shadow-md transition-all active:scale-95"
            >
              <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-inner uppercase">
                {profile?.first_name ? profile.first_name[0] : user.email?.[0]}
              </div>
              <span className="text-sm font-bold text-slate-700 hidden md:block text-left leading-tight">
                {displayName}
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Hesabım</p>
              </span>
            </button>

            {isMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>
                <div className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 py-3 z-20 animate-in fade-in zoom-in duration-200">
                  <div className="px-5 py-3 border-b border-slate-50 mb-2">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] leading-none mb-1">
                      {profile?.role === 'host' ? 'İlan Veren Paneli' : 'Müşteri Paneli'}
                    </p>
                    <p className="text-sm font-bold text-slate-800 truncate">{user.email}</p>
                  </div>
                  
                  {/* HERKES İÇİN ORTAK: PROFİL */}
                  <Link href="/profile" onClick={() => setIsMenuOpen(false)}>
                    <div className="px-5 py-3 hover:bg-slate-50 text-sm font-bold text-slate-600 cursor-pointer flex items-center gap-3 transition">
                      👤 Profil Bilgileri
                    </div>
                  </Link>

                  {/* SADECE MÜŞTERİ (CUSTOMER) GÖREBİLİR */}
                  {profile?.role === 'customer' && (
                    <Link href="/my-bookings" onClick={() => setIsMenuOpen(false)}>
                      <div className="px-5 py-3 hover:bg-slate-50 text-sm font-bold text-slate-600 cursor-pointer flex items-center gap-3 transition">
                        📅 Rezervasyonlarım
                      </div>
                    </Link>
                  )}
                  
                  {/* SADECE İLAN VEREN (HOST) GÖREBİLİR */}
                  {profile?.role === 'host' && (
                    <>
                      <div className="h-[1px] bg-slate-50 my-2 mx-5"></div>
                      <Link href="/my-cars" onClick={() => setIsMenuOpen(false)}>
                        <div className="px-5 py-3 hover:bg-slate-50 text-sm font-bold text-slate-600 cursor-pointer flex items-center gap-3 transition font-black">
                          🚗 İlanlarımı Yönet
                        </div>
                      </Link>
                      
                      <Link href="/incoming-requests" onClick={() => setIsMenuOpen(false)}>
                        <div className="px-5 py-3 hover:bg-blue-50 text-sm font-bold text-blue-600 cursor-pointer flex items-center gap-3 transition font-black">
                          📩 Gelen Talepler
                        </div>
                      </Link>
                    </>
                  )}

                  <div className="border-t border-slate-50 mt-3 pt-2">
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-5 py-3 hover:bg-red-50 text-sm font-black text-red-500 flex items-center gap-3 transition uppercase tracking-widest"
                    >
                      🚪 Güvenli Çıkış
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <Link href="/login">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-2xl text-sm font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition active:scale-95 uppercase tracking-widest">
              Giriş Yap
            </button>
          </Link>
        )}
      </div>
    </nav>
  )
}