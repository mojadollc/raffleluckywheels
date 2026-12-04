'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Ticket, Tv, Clock, Users, LogIn } from 'lucide-react'

interface Raffle {
  id: string
  title: string
  description: string
  drawDate: string
  ticketPrice: number
  totalTickets: number
  isLive: boolean
  _count: { tickets: number }
}

export default function HomePage() {
  const [raffles, setRaffles] = useState<Raffle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/raffles')
      .then(r => r.json())
      .then(data => { setRaffles(data); setLoading(false) })
  }, [])

  const liveRaffle = raffles.find(r => r.isLive)

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-2 text-xl font-bold">
          <span className="text-3xl">🎡</span>
          <span>Raffle Lucky Wheels</span>
        </div>
        <Link href="/login" className="flex items-center gap-2 text-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
          <LogIn size={16} /> Sign In
        </Link>
      </nav>

      {/* Hero */}
      <div className="text-center py-16 px-4">
        <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-yellow-300 to-pink-400 bg-clip-text text-transparent">
          Win Big. Play Fair.
        </h1>
        <p className="text-white/70 text-lg max-w-xl mx-auto">
          Buy tickets, watch the live draw, and claim your prize. No account needed to enter — just your email.
        </p>
      </div>

      {/* Live Arena Banner */}
      {liveRaffle && (
        <div className="mx-4 md:mx-auto max-w-4xl mb-10">
          <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xl animate-pulse-slow">
            <div className="flex items-center gap-3">
              <span className="bg-white text-red-600 text-xs font-bold px-2 py-1 rounded-full animate-pulse">🔴 LIVE</span>
              <div>
                <p className="font-bold text-lg">{liveRaffle.title}</p>
                <p className="text-white/80 text-sm">Draw is happening now!</p>
              </div>
            </div>
            <Link href={`/raffle/${liveRaffle.id}`} className="bg-white text-red-600 font-bold px-6 py-3 rounded-xl hover:bg-red-50 transition flex items-center gap-2">
              <Tv size={18} /> Watch Live Draw
            </Link>
          </div>
        </div>
      )}

      {/* Raffles Grid */}
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Ticket size={24} className="text-yellow-400" /> Active Raffles
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white/5 rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {raffles.map(raffle => (
              <RaffleCard key={raffle.id} raffle={raffle} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function RaffleCard({ raffle }: { raffle: Raffle }) {
  const soldPct = Math.round((raffle._count.tickets / raffle.totalTickets) * 100)
  const drawDate = new Date(raffle.drawDate)
  const daysLeft = Math.max(0, Math.ceil((drawDate.getTime() - Date.now()) / 86400000))

  return (
    <Link href={`/raffle/${raffle.id}`} className="group block bg-white/5 hover:bg-white/10 border border-white/10 hover:border-violet-400/50 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-3">
        <span className="text-3xl">🎟️</span>
        {raffle.isLive && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">LIVE</span>
        )}
      </div>
      <h3 className="font-bold text-lg mb-1 group-hover:text-yellow-300 transition">{raffle.title}</h3>
      <p className="text-white/60 text-sm mb-4 line-clamp-2">{raffle.description}</p>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-white/70">
          <span className="flex items-center gap-1"><Users size={13} /> {raffle._count.tickets}/{raffle.totalTickets} sold</span>
          <span className="flex items-center gap-1"><Clock size={13} /> {daysLeft}d left</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-1.5">
          <div className="bg-violet-400 h-1.5 rounded-full transition-all" style={{ width: `${soldPct}%` }} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-yellow-300 font-bold text-lg">${raffle.ticketPrice}</span>
        <span className="text-xs bg-violet-600 px-3 py-1 rounded-full">Buy Tickets →</span>
      </div>
    </Link>
  )
}
