import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const APP_URL = process.env.NEXT_PUBLIC_APP_URL

export async function sendTicketConfirmationEmail({
  to,
  name,
  ticketNumbers,
  raffleName,
  drawDate,
  activationToken,
}: {
  to: string
  name: string
  ticketNumbers: string[]
  raffleName: string
  drawDate: string
  activationToken: string
}) {
  const activationLink = `${APP_URL}/activate/${activationToken}`

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject: `🎟️ Your Raffle Tickets for ${raffleName}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h1 style="color:#7c3aed">🎡 Raffle Lucky Wheels</h1>
        <p>Hi <strong>${name}</strong>,</p>
        <p>Your ticket purchase was successful! Here are your ticket details:</p>

        <div style="background:#f5f3ff;border-radius:12px;padding:20px;margin:20px 0">
          <p style="margin:0 0 8px"><strong>Raffle:</strong> ${raffleName}</p>
          <p style="margin:0 0 8px"><strong>Draw Date:</strong> ${drawDate}</p>
          <p style="margin:0"><strong>Your Ticket Numbers:</strong></p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
            ${ticketNumbers.map(n => `<span style="background:#7c3aed;color:white;padding:4px 12px;border-radius:20px;font-weight:bold">${n}</span>`).join('')}
          </div>
        </div>

        <p>To view your tickets and watch the live draw, click the button below to set up your account:</p>

        <a href="${activationLink}" style="display:inline-block;background:#7c3aed;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0">
          View My Tickets & Set Password
        </a>

        <p style="color:#6b7280;font-size:14px">This link will expire in 24 hours. If you didn't purchase these tickets, please ignore this email.</p>
        <p style="color:#6b7280;font-size:14px">Good luck! 🍀</p>
      </div>
    `,
  })
}
