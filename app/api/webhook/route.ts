import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'
import { sendTicketConfirmationEmail } from '@/lib/email'
import { signToken } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.CheckoutSession
  const { raffleId, name, email, quantity } = session.metadata!

  const raffle = await prisma.raffle.findUnique({ where: { id: raffleId } })
  if (!raffle) return NextResponse.json({ error: 'Raffle not found' }, { status: 404 })

  // Upsert guest
  let guest = await prisma.guest.findUnique({ where: { email } })
  if (!guest) {
    const activationToken = uuidv4()
    guest = await prisma.guest.create({
      data: { email, name, activationToken },
    })
  }

  // Create tickets
  const ticketCount = parseInt(quantity)
  const ticketNumbers: string[] = []
  for (let i = 0; i < ticketCount; i++) {
    const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
    await prisma.ticket.create({
      data: {
        ticketNumber,
        raffleId,
        guestId: guest.id,
        stripeSessionId: session.id,
        paid: true,
      },
    })
    ticketNumbers.push(ticketNumber)
  }

  // Send confirmation email
  const activationToken = guest.activationToken ?? signToken({ guestId: guest.id, email })
  await sendTicketConfirmationEmail({
    to: email,
    name,
    ticketNumbers,
    raffleName: raffle.title,
    drawDate: raffle.drawDate.toLocaleDateString('en-US', { dateStyle: 'full' }),
    activationToken,
  })

  return NextResponse.json({ received: true })
}
