import "dotenv/config"
import { z } from "zod"
const schema = z.object({
  DB_URL: z.string("Please enter a DB_URL"),
  PORT: z.coerce.number().default(3000),
  WEB: z.url({ protocol: /^https?$/, error: "Please enter a valid WEB url, for example http://localhost:5173" }).default("http://localhost:5173"),
  NODE_ENV: z.string().default("development"),
  SMTP_USER: z.string().optional(),
  SMTP_KEY: z.string().optional(),
  MAIL_FROM: z.email("Please enter a valid MAIL_FROM email").optional(),
  MAIL_TO: z.email("Please enter a valid MAIL_TO email").optional(),
})
const parsed = schema.safeParse(process.env)
if (!parsed.success) { console.error("please enter these env keys, they are missing or invalid and the server won't work:", Object.keys(z.flattenError(parsed.error).fieldErrors)); process.exit(1) }
export const env = parsed.data
