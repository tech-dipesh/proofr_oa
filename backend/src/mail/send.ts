import { env } from "@/infra/env"
const { SMTP_USER, SMTP_KEY, MAIL_FROM, MAIL_TO } = env
export const mailready = Boolean(SMTP_USER && SMTP_KEY && MAIL_FROM && MAIL_TO)
let today = 0
setInterval(() => { today = 0 }, 1000 * 60 * 60 * 24).unref()
export const canspend = () => today < 100
export async function sendtest(subject: string, text: string) {
  today += 1
  
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "api-key": SMTP_KEY,
    },
    body: JSON.stringify({
      sender: { email: MAIL_FROM },
      to: [{ email: MAIL_TO }],
      subject: `[test] ${subject}`,
      textContent: text,
    }),
  })

  if (!response.ok) {
    const bodyContent = await response.json()
    throw new Error(`Brevo send failed: ${response.status} ${JSON.stringify(bodyContent)}`)
  }
}