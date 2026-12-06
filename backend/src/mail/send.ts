import nodemailer from "nodemailer"
import { env } from "@/infra/env"
const { SMTP_USER, SMTP_KEY, MAIL_FROM, MAIL_TO } = env
export const mailready = Boolean(SMTP_USER && SMTP_KEY && MAIL_FROM && MAIL_TO)
const mail = nodemailer.createTransport({ host: "smtp-relay.brevo.com", port: 587, auth: { user: SMTP_USER, pass: SMTP_KEY } })
let today = 0
setInterval(() => { today = 0 }, 1000 * 60 * 60 * 24).unref()
export const canspend = () => today < 100
export async function sendtest(subject: string, text: string) {
  today += 1
  await mail.sendMail({ from: MAIL_FROM, to: MAIL_TO, subject: `[test] ${subject}`, text })
}
