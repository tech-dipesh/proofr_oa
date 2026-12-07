import { Router } from "express"
import { z } from "zod"
import { checkmx } from "@/email/mx"
import { db } from "@/infra/db"
import { withCatch } from "@/infra/errors"
import { validate } from "@/infra/validate"
import { rank } from "@/people/rank"
import { seeker } from "@/profile/seeker"
const router = Router()
const one = z.object({ id: z.uuid("Please enter a valid id") })
const batch = 5
router.get("/", withCatch(async (req, res) => {
  const mine = await seeker(req.sid)
  if (!mine) { res.status(409).json({ error: "please add your profile first" }); return }
  const founders = await db.founder.findMany({ include: { startup: true } })
  const sent = await db.outreach.findMany({ where: { sid: req.sid, status: { not: "drafted" } }, select: { founderId: true } })
  const done = new Set(sent.map((o) => o.founderId))
  const ranked = founders.map((f) => ({ f, contacted: done.has(f.id), ...rank(mine, f) }))
  const order = (a: (typeof ranked)[number], b: (typeof ranked)[number]) => b.score - a.score || Number(b.f.kind === "verified") - Number(a.f.kind === "verified") || a.f.name.localeCompare(b.f.name)
  const sorted = ranked.toSorted(order)
  const open = sorted.filter((x) => !x.contacted)
  const rows = req.query.all === "1" ? sorted : open.slice(0, batch)
  res.json({
    left: open.length,
    rows: rows.map(({ f, contacted, score, why, confidence }) => ({
      id: f.id, name: f.name, role: f.role, score, why, confidence, contacted, email: f.email, kind: f.kind, mx: f.mx,
      startup: { name: f.startup.name, domain: f.startup.domain, city: f.startup.city, batch: f.startup.batch, tags: f.startup.tags },
    })),
  })
}))
router.get("/:id", validate(one, "params"), withCatch(async (req, res) => {
  const mine = await seeker(req.sid)
  if (!mine) { res.status(409).json({ error: "please add your profile first" }); return }
  const found = await db.founder.findUnique({ where: { id: String(req.params.id) }, include: { startup: true } })
  if (!found) { res.status(404).json({ error: "person not found" }); return }
  const { vec, ...safe } = found
  res.json({ ...safe, ...rank(mine, found) })
}))
router.post("/:id/recheck", validate(one, "params"), withCatch(async (req, res) => {
  const id = String(req.params.id)
  const found = await db.founder.findUnique({ where: { id } })
  if (!found) { res.status(404).json({ error: "person not found" }); return }
  const mx = await checkmx(found.email.split("@")[1] ?? "")
  await db.founder.update({ where: { id }, data: { mx } })
  res.json({ mx })
}))
export default router
