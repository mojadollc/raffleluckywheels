import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, signToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()

  const guest = await prisma.guest.findUnique({ where: { email } })
  if (!guest || !guest.passwordHash || !guest.activated) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }

  const valid = await comparePassword(password, guest.passwordHash)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }

  const token = signToken({ guestId: guest.id, email: guest.email })
  return NextResponse.json({ token, name: guest.name })
}
