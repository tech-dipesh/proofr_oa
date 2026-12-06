import { extractText, getDocumentProxy } from "unpdf"
import type { ProfileInput } from "@/profile/schema"
import { skillsIn } from "@/profile/tags"
const heads = { education: /^education/i, experience: /^(work )?experience|^internships?/i, projects: /^projects?/i, skills: /^(technical )?skills/i }
const cities = ["bengaluru", "bangalore", "delhi", "new delhi", "gurugram", "gurgaon", "noida", "mumbai", "pune", "hyderabad", "chennai", "kolkata", "chandigarh", "mohali", "jaipur", "ahmedabad", "kochi", "indore", "lucknow"]
const roles = /intern|engineer|developer|analyst|manager|lead|associate|trainee|volunteer|freelance|consultant|designer|researcher/i
const skip = /^(remote|present|onsite|hybrid|full[- ]time|part[- ]time|contract)$/i
const bullet = /^[•●▪◦*\-–—]\s*/
export async function pdftext(file: Buffer) {
  const pdf = await getDocumentProxy(new Uint8Array(file))
  const { text } = await extractText(pdf, { mergePages: true })
  return text
}
function split(lines: string[]) {
  const out: Record<string, string[]> = { top: [] }
  let key = "top"
  for (const line of lines) {
    const hit = Object.entries(heads).find(([, re]) => line.length < 30 && re.test(line))
    if (hit) { key = hit[0]; out[key] = []; continue }
    out[key]?.push(line)
  }
  return out
}
const title = (s: string) => s.replace(/indian institute of technology/i, "IIT").replace(/\b(university|institute|college|school|of|engineering)\b/gi, "").replace(/\s+/g, " ").trim()
function siteof(top: string) {
  const full = (top.match(/https?:\/\/[^\s)|,]+/g) ?? []).find((u) => !/github\.com|linkedin\.com/i.test(u))
  if (full) return full
  const bare = top.replace(/\S+@\S+/g, " ").match(/(?<![\w.@/])(?:[\w-]+\.)+(?:me|dev|io|app|xyz|tech|in|com)(?:\/[^\s|,]*)?/gi) ?? []
  const pick = bare.find((d) => !/github\.com|linkedin\.com|gmail\.com/i.test(d))
  return pick ? `https://${pick}` : ""
}
function companies(lines: string[]) {
  const found: string[] = []
  for (const line of lines.filter((l) => !bullet.test(l))) {
    for (const seg of line.split(/\s+[|–—-]\s+|\s+at\s+|\s+@\s+|,\s+/).map((s) => s.trim())) {
      const words = seg.split(" ").length
      const ok = seg.length >= 2 && seg.length <= 40 && words <= 5 && /^[A-Z]/.test(seg) && !/\d/.test(seg) && !roles.test(seg) && !skip.test(seg) && !cities.includes(seg.toLowerCase())
      if (ok && !found.includes(seg)) found.push(seg)
    }
  }
  return found.slice(0, 6)
}
function projects(lines: string[]) {
  const out: { name: string; about: string; skills: string[] }[] = []
  for (const line of lines) {
    const isbullet = bullet.test(line)
    const last = out.at(-1)
    if (isbullet && last) { last.about = `${last.about} ${line.replace(bullet, "")}`.trim().slice(0, 400); last.skills = skillsIn(`${last.skills.join(" ")} ${line}`); continue }
    if (!isbullet && line.length <= 90 && /^[A-Z0-9]/.test(line)) {
      const [name = line] = line.split(/\s+[|–—-]\s+/)
      out.push({ name: name.trim().slice(0, 80), about: "", skills: skillsIn(line) })
    }
  }
  return out.slice(0, 10)
}
export function parsecv(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean)
  const sec = split(lines)
  const top = (sec.top ?? []).slice(0, 8)
  const topText = top.join(" ")
  const first = top[0] ?? ""
  const name = /^[A-Za-z .'-]+$/.test(first) && first.split(" ").length <= 4 ? first : ""
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? ""
  const handle = text.match(/github\.com\/([\w-]+)/i)?.[1]
  const city = cities.find((c) => topText.toLowerCase().includes(c)) ?? ""
  const line = (sec.education ?? []).find((l) => /university|institute|college|\biit|\bnit\b|iiit|bits/i.test(l))
  const part = line?.split(/\s+[|–—]\s+|,\s+/).find((p) => /university|institute|college|\biit|\bnit\b|iiit|bits/i.test(p)) ?? ""
  const college = part.replace(/\(?\b(19|20)\d{2}\b.*$/, "").trim()
  const degree = (sec.education ?? []).join(" ").match(/\b(BCA|MCA|BBA|MBA|B\.?Tech|M\.?Tech|B\.?E|B\.?Sc|M\.?Sc|B\.?Com|Bachelor of [A-Za-z ]+|Master of [A-Za-z ]+)\b/i)?.[1]?.trim() ?? ""
  const found: Partial<ProfileInput> = {
    name, email, college, degree, school: college ? title(college) || college : "", city: city ? city.charAt(0).toUpperCase() + city.slice(1) : "",
    github: handle ? `https://github.com/${handle}` : "", site: siteof(topText), skills: skillsIn(text),
    companies: companies(sec.experience ?? []), projects: projects(sec.projects ?? []),
  }
  return Object.fromEntries(Object.entries(found).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : Boolean(v)))) as Partial<ProfileInput>
}
