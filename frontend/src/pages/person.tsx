import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { api, msg, useFetchData } from "@/lib/api"
import { button, Fail, Label, Note, quiet } from "@/pages/ui"
import type { Detail } from "@/types"
const names: Record<string, string | undefined> = { skill: "skill fit", college: "same college", company: "same company", vec: "profile similarity", hiring: "has a careers page", city: "same city", role: "founder role" }
export function Component() {
  const { id } = useParams()
  const go = useNavigate()
  const { data, error, loading } = useFetchData<Detail>(`/people/${id ?? ""}`)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const write = async () => {
    setBusy(true)
    setErr(undefined)
    try { await go(`/draft/${(await api.post<{ id: string }>("/outreach", { founderId: id })).data.id}`) } catch (error) { setErr(msg(error)); setBusy(false) }
  }
  if (loading) return <Note>Loading</Note>
  if (error || !data) return <div><Fail>{error}</Fail><Link to="/people" className={quiet}>Back to people</Link></div>
  return (
    <section className="grid gap-8">
      <div>
        <h1 className="font-head text-4xl font-semibold tracking-tight">{data.name}</h1>
        <Note>{data.role} at {data.startup.name}, {data.startup.city}, {data.startup.batch}</Note>
        <Note>{data.startup.about}</Note>
      </div>
      <p>{data.why}</p>
      <div>
        <Label>background</Label>
        <p>{data.college ?? "College not listed"}</p>
        {!!data.companies.length && <p>{data.companies.join(", ")}</p>}
        <a href={data.source} target="_blank" rel="noreferrer" className="text-sm text-mute underline underline-offset-4">source</a>
      </div>
      <div>
        <Label>email</Label>
        <p className="font-mono text-sm">{data.email}</p>
        <Note>{data.kind === "published" ? "published by them" : "guessed from their name and domain, the mailbox is not confirmed"}. {data.mx ? "The domain accepts mail." : "The domain has no mail records."}</Note>
      </div>
      <div>
        <button className={button} disabled={busy} onClick={() => { void write() }}>{busy ? "Writing" : "Write email"}</button>
        {err && <Fail>{err}</Fail>}
      </div>
      <details>
        <summary className="min-h-11 text-sm text-mute">why this rank</summary>
        <ul className="font-mono text-sm">
          {data.breakdown.map((b) => <li key={b.key}>{names[b.key] ?? b.key}: {b.used ? `${b.points} of ${b.weight}` : "not enough data"}</li>)}
        </ul>
        <Note>score {data.score}, data confidence {data.confidence}%</Note>
      </details>
    </section>
  )
}
