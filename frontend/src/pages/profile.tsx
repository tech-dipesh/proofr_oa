import { useState } from "react"
import type { ChangeEvent, SubmitEvent } from "react"
import { api, msg, useFetchData } from "@/lib/api"
import { area, button, Fail, field, Label, Note, quiet } from "@/pages/ui"
import type { Profile } from "@/types"
type Form = { name: string; email: string; college: string; degree: string; school: string; city: string; skills: string; companies: string; interests: string; github: string; site: string; projects: { name: string; about: string; skills: string }[] }
function items(text: string) {
  const parts = text.split(",")
  const clean = parts.map((x) => x.trim())
  return clean.filter(Boolean)
}
const toform = (p: Profile): Form => ({ ...p, skills: p.skills.join(", "), companies: p.companies.join(", "), interests: p.interests.join(", "), projects: p.projects.map((x) => ({ name: x.name, about: x.about, skills: x.skills.join(", ") })) })
function Editor({ initial }: { initial: Profile }) {
  const [form, setForm] = useState(toform(initial))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const [done, setDone] = useState("")
  const showDegree = Boolean(initial.degree)
  const set = (key: keyof Omit<Form, "projects">) => (e: ChangeEvent<HTMLInputElement>) => { setForm({ ...form, [key]: e.target.value }); setDone("") }
  const setProject = (i: number, key: "name" | "about" | "skills", value: string) => { setForm({ ...form, projects: form.projects.map((p, n) => (n === i ? { ...p, [key]: value } : p)) }); setDone("") }
  const save = async () => {
    setBusy(true)
    setErr(undefined)
    try {
      const projects = form.projects.map((p) => ({ name: p.name, about: p.about, skills: items(p.skills) }))
      await api.put("/profile", { ...form, skills: items(form.skills), companies: items(form.companies), interests: items(form.interests), projects })
      setDone("Saved")
    } catch (error) { setErr(msg(error)) } finally { setBusy(false) }
  }
  const text = (key: keyof Omit<Form, "projects">, label: string) => (
    <div><Label>{label}</Label><input className={field} value={form[key]} onChange={set(key)} /></div>
  )
  return (
    <form className="mt-8 grid gap-6" onSubmit={(e: SubmitEvent<HTMLFormElement>) => { e.preventDefault(); void save() }}>
      <div className="grid gap-6 sm:grid-cols-2">
        {text("name", "name")}{text("email", "email")}{text("college", "college")}
        {showDegree && text("degree", "degree")}
        {text("school", "short school name, used in subjects")}{text("city", "city")}
      </div>
      {text("skills", "skills, separated by commas")}
      {text("companies", "past companies, separated by commas")}
      {text("interests", "interests, separated by commas")}
      <div className="grid gap-6 sm:grid-cols-2">{text("github", "github link")}{text("site", "portfolio link")}</div>
      <div className="grid gap-6">
        <Label>projects</Label>
        {form.projects.map((p, i) => (
          <div key={i} className="grid gap-3">
            <input aria-label="project name" className={field} value={p.name} onChange={(e) => { setProject(i, "name", e.target.value) }} />
            <input aria-label="project skills" className={field} value={p.skills} placeholder="skills, separated by commas" onChange={(e) => { setProject(i, "skills", e.target.value) }} />
            <textarea aria-label="project description" className={area} value={p.about} onChange={(e) => { setProject(i, "about", e.target.value) }} />
            <button type="button" className={`${quiet} justify-self-start`} onClick={() => { setForm({ ...form, projects: form.projects.filter((_, n) => n !== i) }) }}>remove project</button>
          </div>
        ))}
        <button type="button" className={`${quiet} justify-self-start`} onClick={() => { setForm({ ...form, projects: [...form.projects, { name: "", about: "", skills: "" }] }) }}>add a project</button>
      </div>
      <div className="flex items-center gap-5">
        <button className={button} disabled={busy}>{busy ? "Saving" : "Save"}</button>
        {done && <Note>{done}</Note>}
      </div>
      {err && <Fail>{err}</Fail>}
    </form>
  )
}
export function Component() {
  const { data, error, loading } = useFetchData<Profile>("/profile")
  const [fresh, setFresh] = useState<Profile>()
  const [ver, setVer] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const profile = fresh ?? data
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const body = new FormData()
    body.append("cv", file)
    setBusy(true)
    setErr(undefined)
    try { setFresh((await api.post<Profile>("/profile/cv", body)).data); setVer(ver + 1) } catch (error) { setErr(msg(error)) } finally { setBusy(false) }
  }
  if (loading) return <Note>Loading</Note>
  if (error || !profile) return <Fail>{error}</Fail>
const empty = !profile?.college && !profile?.skills?.length;
  return (
    <section>
      <h1 className="font-head text-4xl font-semibold tracking-tight">{profile.name || "Your profile"}</h1>
      <Note>Every email is written from this page. Edit anything and the next draft changes.</Note>
      <div className="mt-8">
        <Label>{empty ? "start by uploading your cv, as a pdf" : "upload a new cv, it fills what it finds"}</Label>
        <input type="file" accept="application/pdf" className="block min-h-11 text-sm" disabled={busy} onChange={(e) => { void upload(e) }} />
        {busy && <Note>Reading your cv</Note>}
        {err && <Fail>{err}</Fail>}
      </div>
      <Editor key={ver} initial={profile} />
    </section>
  )
}
