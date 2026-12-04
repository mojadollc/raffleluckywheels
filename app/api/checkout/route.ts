import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  const { raffleId, name, email, quantity } = await req.json()

  if (!raffleId || !name || !email || !quantity) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const raffle = await prisma.raffle.findUnique({ where: { id: raffleId } })
  if (!raffle) return NextResponse.json({ error: 'Raffle not found' }, { status: 404 })

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: { name: `${raffle.title} - Raffle Ticket x${quantity}` },
          unit_amount: Math.round(raffle.ticketPrice * 100),
        },
        quantity,
      },
    ],
    customer_email: email,
    metadata: { raffleId, name, email, quantity: String(quantity) },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/raffle/${raffleId}?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/raffle/${raffleId}?canceled=1`,
  })

  return NextResponse.json({ url: session.url })
}
