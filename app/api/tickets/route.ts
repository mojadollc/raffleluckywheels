import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { guestId } = verifyToken(auth.slice(7))
    const tickets = await prisma.ticket.findMany({
      where: { guestId, paid: true },
      include: { raffle: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(tickets)
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }
}
