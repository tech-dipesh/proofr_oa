import { Router } from "express"
import { z } from "zod"
import { db } from "@/infra/db"
import { withCatch } from "@/infra/errors"
import { validate } from "@/infra/validate"
import { rank } from "@/people/rank"
import { tagsOf } from "@/profile/tags"
const router = Router()
const one = z.object({ id: z.uuid("Please enter a valid id") })
async function me(sid: string) {
  const mine = await db.profile.findUnique({ where: { sid }, include: { projects: true } })
  if (!mine?.vec.length) return null
  const words = [...mine.skills, ...mine.interests, ...mine.projects.flatMap((p) => p.skills)]
  return { college: mine.college, city: mine.city, companies: mine.companies, tags: tagsOf(words), vec: mine.vec }
}
router.get("/", withCatch(async (req, res) => {
  const mine = await me(req.sid)
  if (!mine) { res.status(409).json({ error: "please add your profile first" }); return }
  const founders = await db.founder.findMany({ include: { startup: true } })
  const ranked = founders.map((f) => ({ f, ...rank(mine, f) }))
  const order = (a: (typeof ranked)[number], b: (typeof ranked)[number]) => b.score - a.score || Number(b.f.kind === "published") - Number(a.f.kind === "published") || a.f.name.localeCompare(b.f.name)
  const sorted = ranked.toSorted(order)
  res.json(sorted.map(({ f, score, why, confidence }) => ({
    id: f.id, name: f.name, role: f.role, score, why, confidence, email: f.email, kind: f.kind, mx: f.mx,
    startup: { name: f.startup.name, domain: f.startup.domain, city: f.startup.city, batch: f.startup.batch, tags: f.startup.tags },
  })))
}))
router.get("/:id", validate(one, "params"), withCatch(async (req, res) => {
  const mine = await me(req.sid)
  if (!mine) { res.status(409).json({ error: "please add your profile first" }); return }
  const found = await db.founder.findUnique({ where: { id: String(req.params.id) }, include: { startup: true } })
  if (!found) { res.status(404).json({ error: "person not found" }); return }
  const { vec, ...safe } = found
  res.json({ ...safe, ...rank(mine, found) })
}))
export default router
