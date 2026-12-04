'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Ticket, Tv, LogOut, Clock, CheckCircle } from 'lucide-react'

interface TicketWithRaffle {
  id: string
  ticketNumber: string
  paid: boolean
  createdAt: string
  raffle: {
    id: string
    title: string
    drawDate: string
    isLive: boolean
    ticketPrice: number
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [tickets, setTickets] = useState<TicketWithRaffle[]>([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const storedName = localStorage.getItem('auth_name')
    if (!token) { router.push('/login'); return }
    setName(storedName ?? 'Guest')

    fetch('/api/tickets', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.status === 401) { router.push('/login'); return null } return r.json() })
      .then(data => { if (data) setTickets(data); setLoading(false) })
  }, [router])

  function logout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_name')
    router.push('/')
  }

  const grouped = tickets.reduce<Record<string, TicketWithRaffle[]>>((acc, t) => {
    acc[t.raffle.id] = acc[t.raffle.id] ?? []
    acc[t.raffle.id].push(t)
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="text-3xl">🎡</span> Raffle Lucky Wheels
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-white/60 text-sm">Hi, <strong className="text-white">{name}</strong></span>
          <button onClick={logout} className="flex items-center gap-2 text-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-2 flex items-center gap-3">
          <Ticket size={28} className="text-yellow-400" /> My Tickets
        </h1>
        <p className="text-white/60 mb-8">All your purchased raffle tickets in one place.</p>

        {loading ? (
          <div className="grid gap-4">
            {[1,2].map(i => <div key={i} className="bg-white/5 rounded-2xl h-40 animate-pulse" />)}
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
            <Ticket size={48} className="text-white/20 mx-auto mb-4" />
            <p className="text-white/50 text-lg">No tickets yet</p>
            <Link href="/" className="mt-4 inline-block bg-violet-600 hover:bg-violet-500 px-6 py-3 rounded-xl font-semibold transition">
              Browse Raffles
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.values(grouped).map(group => {
              const raffle = group[0].raffle
              const drawDate = new Date(raffle.drawDate)
              return (
                <div key={raffle.id} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="font-bold text-lg">{raffle.title}</h2>
                        {raffle.isLive && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">🔴 LIVE</span>}
                      </div>
                      <p className="text-white/50 text-sm flex items-center gap-1">
                        <Clock size={13} /> Draw: {drawDate.toLocaleDateString('en-US', { dateStyle: 'full' })}
                      </p>
                    </div>
                    <Link href={`/raffle/${raffle.id}?tab=live`} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-xl text-sm font-semibold transition">
                      <Tv size={15} /> Watch Draw
                    </Link>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.map(ticket => (
                      <div key={ticket.id} className="flex items-center gap-2 bg-violet-900/50 border border-violet-500/30 rounded-xl px-3 py-2">
                        <CheckCircle size={14} className="text-green-400" />
                        <span className="font-mono text-sm font-semibold">{ticket.ticketNumber}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-white/40 text-xs mt-3">{group.length} ticket{group.length > 1 ? 's' : ''} · ${(raffle.ticketPrice * group.length).toFixed(2)} total</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
