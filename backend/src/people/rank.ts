import type { Founder, Startup } from "@/generated/prisma/client"
import { same } from "@/people/text"
export const weights = { skill: 25, college: 25, company: 15, vec: 15, hiring: 10, city: 5, role: 5 }
export type Me = { college: string; city: string; companies: string[]; tags: string[]; vec: number[] }
export type Them = Founder & { startup: Startup }
type Signal = { key: keyof typeof weights; frac: number | null; why?: string }
const skill = (me: Me, them: Them): Signal => {
  const theirs = them.startup.tags
  if (!me.tags.length || !theirs.length) return { key: "skill", frac: null }
  const shared = theirs.filter((t) => me.tags.includes(t))
  return { key: "skill", frac: Math.min(shared.length / Math.min(theirs.length, 3), 1), why: shared.length ? `your ${shared.join(" and ")} skills fit what ${them.startup.name} builds` : undefined }
}
const college = (me: Me, them: Them): Signal => {
  const theirs = (them.college ?? "").split(";").map((c) => c.trim())
  if (!me.college || !theirs[0]) return { key: "college", frac: null }
  const hit = theirs.find((c) => same(me.college, c))
  return { key: "college", frac: hit ? 1 : 0, why: hit ? `you both studied at ${hit}` : undefined }
}
const company = (me: Me, them: Them): Signal => {
  if (!me.companies.length || !them.companies.length) return { key: "company", frac: null }
  const hit = them.companies.find((c) => me.companies.some((m) => same(m, c)))
  return { key: "company", frac: hit ? 1 : 0, why: hit ? `you both worked at ${hit}` : undefined }
}
const similar = (me: Me, them: Them): Signal => {
  if (!me.vec.length || me.vec.length !== them.vec.length) return { key: "vec", frac: null }
  const dot = me.vec.reduce((sum, n, i) => sum + n * (them.vec[i] ?? 0), 0)
  const frac = Math.min(Math.max((dot - 0.1) / 0.5, 0), 1)
  return { key: "vec", frac, why: frac >= 0.5 ? `your profile reads close to what ${them.startup.name} does` : undefined }
}
const hiring = (them: Them): Signal => ({ key: "hiring", frac: them.startup.hiring ? 1 : 0, why: them.startup.hiring ? `${them.startup.name} has a careers page` : undefined })
const city = (me: Me, them: Them): Signal => {
  if (!me.city || !them.startup.city) return { key: "city", frac: null }
  const match = same(me.city, them.startup.city)
  return { key: "city", frac: match ? 1 : 0, why: match ? `you are both in ${them.startup.city}` : undefined }
}
const role = (them: Them): Signal => {
  const tech = /cto|tech|engineer/i.test(them.role)
  return { key: "role", frac: tech ? 1 : /ceo/i.test(them.role) ? 0.4 : 0.6, why: tech ? `${them.name.split(" ")[0] ?? "they"} is a technical founder` : undefined }
}
export function rank(me: Me, them: Them) {
  const signals = [skill(me, them), college(me, them), company(me, them), similar(me, them), hiring(them), city(me, them), role(them)]
  const gain = (s: Signal) => weights[s.key] * (s.frac ?? 0)
  const earned = signals.reduce((sum, s) => sum + gain(s), 0)
  const live = signals.reduce((sum, s) => sum + (s.frac === null ? 0 : weights[s.key]), 0)
  const hits = signals.filter((s) => s.why && gain(s) > 0)
  const top = hits.toSorted((a, b) => gain(b) - gain(a))
  const why = top.slice(0, 2).map((s) => s.why).join(". ") || "no strong overlap yet, add more to your profile"
  const breakdown = signals.map((s) => ({ key: s.key, weight: weights[s.key], points: Math.round(gain(s) * 10) / 10, used: s.frac !== null }))
  return { score: Math.round((earned / Math.max(live, 50)) * 100), confidence: live, why, breakdown }
}
