import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.raffle.deleteMany()

  await prisma.raffle.createMany({
    data: [
      {
        title: 'Grand Prize Tesla Model 3',
        description: 'Win a brand new Tesla Model 3! One lucky winner takes home the keys.',
        drawDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ticketPrice: 10,
        totalTickets: 500,
        isLive: false,
      },
      {
        title: 'Luxury Vacation Package',
        description: '7-night all-inclusive trip to Cancun for two. Flights included!',
        drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        ticketPrice: 5,
        totalTickets: 1000,
        isLive: true,
      },
      {
        title: '$5,000 Cash Prize',
        description: 'Cold hard cash. Winner gets $5,000 wired directly to their account.',
        drawDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        ticketPrice: 2,
        totalTickets: 2000,
        isLive: false,
      },
    ],
  })

  console.log('✅ Seeded 3 raffles')
}

main().catch(console.error).finally(() => prisma.$disconnect())
