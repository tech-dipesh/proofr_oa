import { useState } from "react"
import { Link, useParams } from "react-router"
import { api, msg, useFetchData } from "@/lib/api"
import { area, button, Fail, field, Label, Note, quiet } from "@/pages/ui"
import type { Email } from "@/types"
function Editor({ initial }: { initial: Email }) {
  const [info, setInfo] = useState(initial)
  const [subject, setSubject] = useState(initial.subject)
  const [body, setBody] = useState(initial.body)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const [done, setDone] = useState("")
  const url = `/outreach/${info.id}`
  const words = body.split(/\s+/).filter(Boolean).length
  const run = async (label: string, job: () => Promise<Email>) => {
    setBusy(true)
    setErr(undefined)
    setDone("")
    try { setInfo(await job()); setDone(label) } catch (error) { setErr(msg(error)) } finally { setBusy(false) }
  }
  const save = async () => (await api.put<Email>(url, { subject, body })).data
  const send = async () => { await save(); return (await api.post<Email>(`${url}/send`)).data }
  const reset = async () => { const r = (await api.post<Email>(`${url}/reset`)).data; setSubject(r.subject); setBody(r.body); return r }
  return (
    <section className="grid gap-6">
      <div>
        <h1 className="font-head text-4xl font-semibold tracking-tight">{info.person.name}</h1>
        <Note>{info.person.startup}, {info.person.email} ({info.person.kind})</Note>
      </div>
      <div><Label>subject</Label><input className={field} value={subject} onChange={(e) => { setSubject(e.target.value) }} /></div>
      <div><Label>email, {words} words</Label><textarea className={area} value={body} onChange={(e) => { setBody(e.target.value) }} /></div>
      {info.facts.length > 0 && <Note>Uses: {info.facts.join(", ")}</Note>}
      {info.warnings.map((w) => <Note key={w}>{w}</Note>)}
      <div className="flex flex-wrap items-center gap-x-5">
        <button className={button} disabled={busy} onClick={() => { void run("Test sent to your own address", send) }}>Send test to me</button>
        <button className={quiet} disabled={busy} onClick={() => { void run("Saved", save) }}>Save</button>
        <button className={quiet} disabled={busy} onClick={() => { void run("Reset to the generated email", reset) }}>Reset</button>
      </div>
      <Note>Test sends go only to your own address, never to them. Status: {info.status}.</Note>
      {done && <Note>{done}</Note>}
      {err && <Fail>{err}</Fail>}
      <Link to="/track" className={`${quiet} justify-self-start`}>Open the tracker</Link>
    </section>
  )
}
export function Component() {
  const { id } = useParams()
  const { data, error, loading } = useFetchData<Email>(`/outreach/${id ?? ""}`)
  if (loading) return <Note>Loading</Note>
  if (error || !data) return <div><Fail>{error}</Fail><Link to="/people" className={quiet}>Back to people</Link></div>
  return <Editor initial={data} />
}
