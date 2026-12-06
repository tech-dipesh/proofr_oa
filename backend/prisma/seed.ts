import { readFile } from "node:fs/promises"
import { z } from "zod"
import { checkmx } from "@/email/mx"
import { db } from "@/infra/db"
import { embed } from "@/infra/embed"
import { tags } from "@/profile/tags"
const founder = z.object({
  name: z.string(),
  role: z.string(),
  college: z.string().optional(),
  companies: z.array(z.string()).default([]),
  bio: z.string(),
  source: z.httpUrl(),
  email: z.email().optional(),
})
const startup = z.object({
  name: z.string(),
  domain: z.string(),
  about: z.string(),
  city: z.string(),
  batch: z.string(),
  tags: z.array(z.enum(tags)),
  hiring: z.boolean(),
  source: z.httpUrl(),
  founders: z.array(founder),
})
const rows = z.array(startup).parse(JSON.parse(await readFile(new URL("./startups.json", import.meta.url), "utf8")))
const dead: string[] = []
for (const { founders, ...s } of rows) {
  const saved = await db.startup.upsert({ where: { name: s.name }, create: s, update: s })
  for (const f of founders) {
    const [first = ""] = f.name.toLowerCase().split(" ")
    const email = f.email ?? `${first.replace(/[^a-z]/g, "")}@${s.domain}`
    const kind: "published" | "guessed" = f.email ? "published" : "guessed"
    const mx = await checkmx(email.split("@")[1] ?? s.domain)
    if (!mx && !dead.includes(s.domain)) dead.push(s.domain)
    const vec = await embed(`${f.name}, ${f.role} at ${s.name}. ${s.about}. ${f.bio}`)
    const { email: _, ...rest } = f
    const data = { ...rest, college: f.college ?? null, email, kind, mx, vec }
    await db.founder.upsert({ where: { startupId_name: { startupId: saved.id, name: f.name } }, create: { ...data, startupId: saved.id }, update: data })
  }
}
console.log(`seeded ${rows.length} startups`)
if (dead.length) console.log("domains with no mail records, check these:", dead.join(", "))
await db.$disconnect()
