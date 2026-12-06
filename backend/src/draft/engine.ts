import type { Founder, Startup } from "@/generated/prisma/client"
import { same } from "@/people/text"
import { nice, tagsOf } from "@/profile/tags"
export type Seeker = { name: string; school: string; college: string; degree: string; skills: string[]; companies: string[]; tags: string[]; projects: { name: string; skills: string[] }[] }
type Them = Founder & { startup: Startup }
const banned = /passionate|excited to|reaching out|i would love|i'd love|leverage|journey|delve|hope this|synergy|innovative|cutting-edge|—|–/i
const at = <T>(list: readonly [T, ...T[]], n: number) => list[n % list.length] ?? list[0]
const seedof = (id: string) => Array.from(id, (c) => c.charCodeAt(0)).reduce((s, n) => (s * 31 + n) % 9973, 7)
export function build(me: Seeker, them: Them) {
  const seed = seedof(them.id)
  const facts = new Set<string>()
  const use = (text: string) => { facts.add(text); return text }
  const first = them.name.split(" ")[0] ?? them.name
  const school = use(me.school || me.college)
  const startup = use(them.startup.name)
  const college = (them.college ?? "").split(";").map((c) => c.trim()).find((c) => c && me.college && same(me.college, c))
  const company = them.companies.find((c) => me.companies.some((m) => same(m, c)))
  const tag = them.startup.tags.find((t) => me.tags.includes(t)) ?? them.startup.tags[0] ?? "early stage"
  const who = me.degree ? `I study ${use(me.degree)} at ${school}` : `I'm a student at ${school}`
  const hook = college
    ? at([() => `Saw you went to ${use(college)}. ${who}.`, () => `${who}, and I noticed you studied at ${use(college)} too.`, () => `I noticed you studied at ${use(college)}, which is where I am. ${who}.`], seed)()
    : company
      ? at([() => `${who}. I saw you worked at ${use(company)}, and so did I.`, () => `Saw you worked at ${use(company)}, where I've worked too. ${who}.`], seed)()
      : at([() => `${who}. ${startup} came up when I was looking at ${use(tag)} startups.`, () => `${who}, and I've been looking at ${use(tag)} startups. ${startup} stood out.`], seed)()
  const rated = me.projects.map((p) => ({ p, hits: tagsOf(p.skills).filter((t) => them.startup.tags.includes(t)).length }))
  const best = rated.toSorted((a, b) => b.hits - a.hits)[0]?.p
  const stack = (best?.skills ?? []).slice(0, 2).map(nice)
  const using = stack.length ? ` with ${use(stack.join(" and "))}` : ""
  const lead = me.skills.slice(0, 2).map(nice)
  const proof = best
    ? at([() => `I built ${use(best.name)}${using}, so ${startup}'s ${use(tag)} work caught my eye.`, () => `I built ${use(best.name)}${using}. ${startup} is doing ${use(tag)} work I'd like to learn from.`, () => `One thing I built: ${use(best.name)}${using}. ${startup}'s ${use(tag)} work felt related.`], seed + 2)()
    : lead.length ? `I mostly work with ${use(lead.join(" and "))}, and ${startup}'s ${use(tag)} work stood out.` : ""
  const ask = them.startup.hiring
    ? at(["Are you taking interns right now? Even 10 minutes on how your team works would help.", "Are you taking interns at the moment? I'd be grateful for 10 minutes of your time. No worries if you're busy.", `Is ${startup} open to interns right now? Even a short chat would help.`], seed + 3)
    : "Do you ever take interns? Even 10 minutes on how your team works would help."
  const parts = seed % 2 ? [hook, `${proof} ${ask}`.trim()] : [hook, proof, ask]
  const sign = me.name.split(" ")[0] ?? ""
  const body = [`Hi ${first},`, ...parts.filter(Boolean), sign].join("\n\n")
  const subject = college
    ? at([`${school} student, question about ${startup}`, `quick question about ${startup}`], seed + 1)
    : at([`quick question about ${startup}`, `${school} student, question about ${startup}`, `question about ${startup}`], seed + 1)
  return { subject, body, facts: [...facts] }
}
export function lint(subject: string, body: string, facts: string[]) {
  const words = body.split(/\s+/).filter(Boolean).length
  const text = `${subject}\n${body}`
  const gone = facts.filter((f) => !text.includes(f))
  const warnings = [
    ...(banned.test(body) ? ["sounds like a template, try plainer words"] : []),
    ...(words > 110 ? ["a bit long, shorter emails get more replies"] : []),
    ...(words < 30 ? ["very short, add one specific detail"] : []),
    ...gone.map((f) => `${f} is no longer in the email`),
  ]
  return { words, warnings }
}
