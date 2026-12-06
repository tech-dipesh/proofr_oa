import { Router } from "express"
import { z } from "zod"
import { build, lint } from "@/draft/engine"
import { db } from "@/infra/db"
import { withCatch } from "@/infra/errors"
import { validate } from "@/infra/validate"
import { canspend, mailready, sendtest } from "@/mail/send"
import { create, edit } from "@/outreach/schema"
import type { Edit } from "@/outreach/schema"
import { seeker } from "@/profile/seeker"
const router = Router()
const one = z.object({ id: z.uuid("Please enter a valid id") })
const owned = (id: string, sid: string) => db.outreach.findFirst({ where: { id, sid }, include: { founder: { include: { startup: true } } } })
const shape = (o: NonNullable<Awaited<ReturnType<typeof owned>>>) => ({
  id: o.id, subject: o.subject, body: o.body, status: o.status, followup: o.followup, note: o.note, sends: o.sends, updated: o.updated, facts: o.facts,
  ...lint(o.subject, o.body, o.facts),
  person: { id: o.founder.id, name: o.founder.name, role: o.founder.role, email: o.founder.email, kind: o.founder.kind, startup: o.founder.startup.name },
})
router.get("/", withCatch(async (req, res) => {
  const rows = await db.outreach.findMany({ where: { sid: req.sid }, include: { founder: { include: { startup: true } } }, orderBy: { updated: "desc" } })
  res.json(rows.map((o) => ({ id: o.id, name: o.founder.name, startup: o.founder.startup.name, status: o.status, followup: o.followup, note: o.note, updated: o.updated })))
}))
router.post("/", validate(create), withCatch(async (req, res) => {
  const { founderId } = req.body as { founderId: string }
  const found = await db.outreach.findFirst({ where: { sid: req.sid, founderId } })
  if (found) { res.json({ id: found.id }); return }
  const mine = await seeker(req.sid)
  if (!mine) { res.status(409).json({ error: "please add your profile first" }); return }
  const them = await db.founder.findUnique({ where: { id: founderId }, include: { startup: true } })
  if (!them) { res.status(404).json({ error: "person not found" }); return }
  const made = await db.outreach.create({ data: { sid: req.sid, founderId, ...build(mine, them) } })
  res.status(201).json({ id: made.id })
}))
router.get("/:id", validate(one, "params"), withCatch(async (req, res) => {
  const found = await owned(String(req.params.id), req.sid)
  if (!found) { res.status(404).json({ error: "email not found" }); return }
  res.json(shape(found))
}))
router.put("/:id", validate(one, "params"), validate(edit), withCatch(async (req, res) => {
  const id = String(req.params.id)
  if (!(await owned(id, req.sid))) { res.status(404).json({ error: "email not found" }); return }
  await db.outreach.update({ where: { id }, data: req.body as Edit })
  const fresh = await owned(id, req.sid)
  res.json(fresh && shape(fresh))
}))
router.post("/:id/reset", validate(one, "params"), withCatch(async (req, res) => {
  const id = String(req.params.id)
  const found = await owned(id, req.sid)
  const mine = await seeker(req.sid)
  if (!found || !mine) { res.status(404).json({ error: "email or profile not found" }); return }
  await db.outreach.update({ where: { id }, data: build(mine, found.founder) })
  const fresh = await owned(id, req.sid)
  res.json(fresh && shape(fresh))
}))
router.post("/:id/send", validate(one, "params"), withCatch(async (req, res) => {
  const id = String(req.params.id)
  const found = await owned(id, req.sid)
  if (!found) { res.status(404).json({ error: "email not found" }); return }
  if (!mailready) { res.status(503).json({ error: "test sending is not set up on this server yet" }); return }
  const used = await db.outreach.aggregate({ where: { sid: req.sid }, _sum: { sends: true } })
  if ((used._sum.sends ?? 0) >= 10 || !canspend()) { res.status(429).json({ error: "test send limit reached, try again tomorrow" }); return }
  await sendtest(found.subject, found.body)
  await db.outreach.update({ where: { id }, data: { sends: { increment: 1 }, status: found.status === "drafted" ? "sent" : found.status } })
  const fresh = await owned(id, req.sid)
  res.json(fresh && shape(fresh))
}))
export default router
