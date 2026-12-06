import { db } from "@/infra/db"
import { tagsOf } from "@/profile/tags"
export async function seeker(sid: string) {
  const mine = await db.profile.findUnique({ where: { sid }, include: { projects: true } })
  if (!mine?.vec.length) return null
  const words = [...mine.skills, ...mine.interests, ...mine.projects.flatMap((p) => p.skills)]
  const projects = mine.projects.map((p) => ({ name: p.name, skills: p.skills }))
  return { college: mine.college, city: mine.city, companies: mine.companies, tags: tagsOf(words), vec: mine.vec, name: mine.name, school: mine.school, degree: mine.degree, skills: mine.skills, projects }
}
