import { z } from "zod"
const req = (name: string) => z.string(`Please enter a ${name}`).trim()
const list = (name: string, many = `${name}s`) => z.array(req(name).min(1, `Please enter a ${name}`).max(60, `Please enter a shorter ${name}`), `Please enter a list of ${many}`).max(30, `Please enter at most 30 ${many}`)
const url = (name: string, example: string) => z.httpUrl(`Please enter a valid ${name}, for example ${example}`).or(z.literal(""))
const project = z.object({
  name: req("project name").min(1, "Please enter a project name").max(80, "Please enter a shorter project name"),
  about: req("project description").max(400, "Please enter at most 400 characters for the project description"),
  skills: list("project skill"),
})
export const profile = z.object({
  name: req("name").max(80, "Please enter at most 80 characters for the name"),
  email: z.email("Please enter a valid email, for example you@gmail.com").or(z.literal("")),
  college: req("college").max(120, "Please enter at most 120 characters for the college"),
  degree: req("degree").max(40, "Please enter at most 40 characters for the degree"),
  school: req("short school name").max(30, "Please enter at most 30 characters for the short school name"),
  city: req("city").max(60, "Please enter at most 60 characters for the city"),
  skills: list("skill"),
  companies: list("company", "companies"),
  interests: list("interest"),
  projects: z.array(project, "Please enter a list of projects").max(10, "Please enter at most 10 projects"),
  github: url("github link", "https://github.com/tech-dipesh"),
  site: url("portfolio link", "https://dipsharma.me"),
})
export type ProfileInput = z.infer<typeof profile>
