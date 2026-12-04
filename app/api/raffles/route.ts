import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const raffles = await prisma.raffle.findMany({
    orderBy: { drawDate: 'asc' },
    include: { _count: { select: { tickets: { where: { paid: true } } } } },
  })
  return NextResponse.json(raffles)
}
