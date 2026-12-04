'use client'

import { useEffect, useState, use } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Ticket, Tv, Users, Clock, CheckCircle, XCircle } from 'lucide-react'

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

export default function RafflePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const success = searchParams.get('success')
  const canceled = searchParams.get('canceled')

  const [raffle, setRaffle] = useState<Raffle | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'buy' | 'live'>('buy')

  useEffect(() => {
    fetch('/api/raffles')
      .then(r => r.json())
      .then((data: Raffle[]) => setRaffle(data.find(r => r.id === id) ?? null))
  }, [id])

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raffleId: id, name, email, quantity }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else setLoading(false)
  }

  if (!raffle) return (
    <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-violet-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const soldPct = Math.round((raffle._count.tickets / raffle.totalTickets) * 100)
  const drawDate = new Date(raffle.drawDate)

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/" className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition">
          <ArrowLeft size={18} /> Back to Raffles
        </Link>

        {/* Success / Cancel banners */}
        {success && (
          <div className="bg-green-500/20 border border-green-500/40 rounded-xl p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="text-green-400" size={20} />
            <div>
              <p className="font-semibold text-green-300">Payment successful! 🎉</p>
              <p className="text-sm text-green-400/80">Check your email for your ticket details and account setup link.</p>
            </div>
          </div>
        )}
        {canceled && (
          <div className="bg-red-500/20 border border-red-500/40 rounded-xl p-4 mb-6 flex items-center gap-3">
            <XCircle className="text-red-400" size={20} />
            <p className="text-red-300">Payment was canceled. You can try again below.</p>
          </div>
        )}

        {/* Raffle Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-extrabold">{raffle.title}</h1>
            {raffle.isLive && <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">🔴 LIVE</span>}
          </div>
          <p className="text-white/70 mb-4">{raffle.description}</p>
          <div className="flex flex-wrap gap-4 text-sm text-white/60">
            <span className="flex items-center gap-1"><Clock size={14} /> Draw: {drawDate.toLocaleDateString('en-US', { dateStyle: 'full' })}</span>
            <span className="flex items-center gap-1"><Users size={14} /> {raffle._count.tickets}/{raffle.totalTickets} tickets sold</span>
          </div>
          <div className="mt-3 w-full bg-white/10 rounded-full h-2">
            <div className="bg-violet-400 h-2 rounded-full" style={{ width: `${soldPct}%` }} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('buy')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition ${tab === 'buy' ? 'bg-violet-600' : 'bg-white/10 hover:bg-white/20'}`}>
            <Ticket size={16} /> Buy Tickets
          </button>
          <button onClick={() => setTab('live')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition ${tab === 'live' ? 'bg-red-600' : 'bg-white/10 hover:bg-white/20'}`}>
            <Tv size={16} /> Live Arena {raffle.isLive && <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />}
          </button>
        </div>

        {tab === 'buy' ? (
          <BuyTicketsForm
            raffle={raffle}
            name={name} setName={setName}
            email={email} setEmail={setEmail}
            quantity={quantity} setQuantity={setQuantity}
            loading={loading}
            onSubmit={handleCheckout}
          />
        ) : (
          <LiveArena raffle={raffle} />
        )}
      </div>
    </div>
  )
}

function BuyTicketsForm({ raffle, name, setName, email, setEmail, quantity, setQuantity, loading, onSubmit }: {
  raffle: Raffle
  name: string; setName: (v: string) => void
  email: string; setEmail: (v: string) => void
  quantity: number; setQuantity: (v: number) => void
  loading: boolean
  onSubmit: (e: React.FormEvent) => void
}) {
  const total = (raffle.ticketPrice * quantity).toFixed(2)

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form onSubmit={onSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold">Your Details</h2>
        <div>
          <label className="block text-sm text-white/70 mb-1">Full Name</label>
          <input
            type="text" required value={name} onChange={e => setName(e.target.value)}
            placeholder="John Doe"
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-violet-400"
          />
        </div>
        <div>
          <label className="block text-sm text-white/70 mb-1">Email Address</label>
          <input
            type="email" required value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-violet-400"
          />
          <p className="text-xs text-white/40 mt-1">Your ticket confirmation will be sent here</p>
        </div>
        <div>
          <label className="block text-sm text-white/70 mb-1">Number of Tickets</label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-lg transition">−</button>
            <span className="text-2xl font-bold w-8 text-center">{quantity}</span>
            <button type="button" onClick={() => setQuantity(Math.min(10, quantity + 1))} className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-lg transition">+</button>
          </div>
        </div>
        <button
          type="submit" disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 py-3 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2"
        >
          {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : `Pay $${total} →`}
        </button>
      </form>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Order Summary</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-white/60">Raffle</span><span>{raffle.title}</span></div>
          <div className="flex justify-between"><span className="text-white/60">Price per ticket</span><span>${raffle.ticketPrice}</span></div>
          <div className="flex justify-between"><span className="text-white/60">Quantity</span><span>{quantity}</span></div>
          <div className="border-t border-white/10 pt-3 flex justify-between font-bold text-lg">
            <span>Total</span><span className="text-yellow-300">${total}</span>
          </div>
        </div>
        <div className="mt-6 bg-violet-900/40 rounded-xl p-4 text-sm text-white/70 space-y-2">
          <p>✅ Secure payment via Stripe</p>
          <p>📧 Ticket confirmation sent to your email</p>
          <p>🔐 Set your password from the email link</p>
          <p>📺 Watch the live draw from your dashboard</p>
        </div>
      </div>
    </div>
  )
}

function LiveArena({ raffle }: { raffle: Raffle }) {
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  const [rotation, setRotation] = useState(0)

  const segments = ['🎟️', '⭐', '🎯', '💎', '🏆', '🎪', '🌟', '🎨']

  function spinWheel() {
    if (spinning || !raffle.isLive) return
    setSpinning(true)
    setWinner(null)
    const spins = 5 + Math.random() * 5
    const newRotation = rotation + spins * 360 + Math.random() * 360
    setRotation(newRotation)
    setTimeout(() => {
      setSpinning(false)
      setWinner(`TKT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`)
    }, 4000)
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
      <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
        <Tv size={24} className="text-red-400" /> Live Draw Arena
      </h2>
      <p className="text-white/60 mb-8">
        {raffle.isLive ? 'The draw is live! Watch the wheel spin.' : 'The live draw has not started yet. Check back on draw day!'}
      </p>

      {/* Wheel */}
      <div className="relative inline-block mb-8">
        <div
          className="w-64 h-64 rounded-full border-4 border-violet-400 relative overflow-hidden shadow-2xl shadow-violet-500/30"
          style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 4s cubic-bezier(0.17,0.67,0.12,0.99)' : 'none' }}
        >
          {segments.map((seg, i) => (
            <div
              key={i}
              className="absolute w-full h-full flex items-start justify-center pt-4 text-2xl font-bold"
              style={{
                transform: `rotate(${(360 / segments.length) * i}deg)`,
                transformOrigin: 'center',
                background: i % 2 === 0 ? 'rgba(124,58,237,0.4)' : 'rgba(139,92,246,0.3)',
                clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.tan(Math.PI / segments.length)}% 0%)`,
              }}
            >
              {seg}
            </div>
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 bg-violet-600 rounded-full border-4 border-white flex items-center justify-center text-xl">🎡</div>
          </div>
        </div>
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-2xl">▼</div>
      </div>

      {winner && (
        <div className="bg-yellow-400/20 border border-yellow-400/40 rounded-xl p-4 mb-6 animate-bounce">
          <p className="text-yellow-300 font-bold text-lg">🏆 Winner: {winner}</p>
        </div>
      )}

      <button
        onClick={spinWheel}
        disabled={spinning || !raffle.isLive}
        className="bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 disabled:opacity-40 px-8 py-4 rounded-2xl font-bold text-xl transition shadow-lg"
      >
        {spinning ? '🎡 Spinning...' : raffle.isLive ? '🎡 Spin the Wheel!' : '⏳ Draw Not Started'}
      </button>

      {!raffle.isLive && (
        <p className="mt-4 text-white/50 text-sm">
          Draw scheduled for {new Date(raffle.drawDate).toLocaleDateString('en-US', { dateStyle: 'full' })}
        </p>
      )}
    </div>
  )
}
