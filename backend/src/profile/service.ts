import { db } from "@/infra/db"
import { embed } from "@/infra/embed"
import type { ProfileInput } from "@/profile/schema"
function totext(p: ProfileInput) {
  const parts = [
    p.college ? `${p.degree ? `${p.degree} ` : ""}student at ${p.college}` : "",
    p.skills.length ? `skills ${p.skills.join(", ")}` : "",
    p.companies.length ? `worked at ${p.companies.join(", ")}` : "",
    ...p.projects.map((x) => `${x.name} ${x.about}`),
    p.interests.length ? `interests ${p.interests.join(", ")}` : "",
  ]
  return parts.filter(Boolean).join(". ")
}
export const load = (sid: string) => db.profile.upsert({ where: { sid }, create: { sid }, update: {}, include: { projects: true }, omit: { vec: true } })
export async function save(sid: string, data: ProfileInput) {
  const { projects, ...rest } = data
  const text = totext(data)
  const vec = text ? await embed(text) : []
  const fields = { ...rest, vec }
  return db.profile.upsert({
    where: { sid },
    create: { ...fields, sid, projects: { create: projects } },
    update: { ...fields, projects: { deleteMany: {}, create: projects } },
    include: { projects: true },
    omit: { vec: true },
  })
}
export async function current(sid: string): Promise<ProfileInput> {
  const { name, email, college, degree, school, city, skills, companies, interests, github, site, projects } = await load(sid)
  return { name, email, college, degree, school, city, skills, companies, interests, github, site, projects: projects.map((p) => ({ name: p.name, about: p.about, skills: p.skills })) }
}
