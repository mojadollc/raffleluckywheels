import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const { token, password } = await req.json()

  if (!token || !password || password.length < 8) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const guest = await prisma.guest.findUnique({ where: { activationToken: token } })
  if (!guest) {
    return NextResponse.json({ error: 'Invalid or expired activation link' }, { status: 400 })
  }

  const passwordHash = await hashPassword(password)
  await prisma.guest.update({
    where: { id: guest.id },
    data: { passwordHash, activated: true, activationToken: null },
  })

  const authToken = signToken({ guestId: guest.id, email: guest.email })
  return NextResponse.json({ token: authToken, name: guest.name })
}
