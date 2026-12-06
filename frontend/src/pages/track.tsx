import { useState } from "react"
import { Link } from "react-router"
import { api, msg, useFetchData } from "@/lib/api"
import { Fail, field, Note } from "@/pages/ui"
import type { Status, Track } from "@/types"
const statuses: [Status, string][] = [["drafted", "drafted"], ["sent", "sent"], ["replied", "replied"], ["meeting", "meeting"], ["noresponse", "no response"]]
function Line({ t }: { t: Track }) {
  const [status, setStatus] = useState(t.status)
  const [followup, setFollowup] = useState(t.followup)
  const [note, setNote] = useState(t.note)
  const [err, setErr] = useState<string>()
  const patch = async (change: { status?: Status; followup?: string; note?: string }) => {
    setErr(undefined)
    try { await api.put(`/outreach/${t.id}`, change) } catch (error) { setErr(msg(error)) }
  }
  return (
    <li className="py-4">
      <Link to={`/draft/${t.id}`} className="inline-flex min-h-11 items-center"><strong>{t.name}</strong>, {t.startup}</Link>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <select aria-label="status" className={`${field} w-auto`} value={status} onChange={(e) => { const v = e.target.value as Status; setStatus(v); void patch({ status: v }) }}>
          {statuses.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
        <input aria-label="follow up date" type="date" className={`${field} w-auto`} value={followup} onChange={(e) => { setFollowup(e.target.value); void patch({ followup: e.target.value }) }} />
        <input aria-label="note" className={`${field} min-w-48 flex-1`} placeholder="note" value={note} onChange={(e) => { setNote(e.target.value) }} onBlur={() => { void patch({ note }) }} />
      </div>
      {err && <Fail>{err}</Fail>}
    </li>
  )
}
export function Component() {
  const { data, error, loading } = useFetchData<Track[]>("/outreach")
  if (loading) return <Note>Loading</Note>
  if (error || !data) return <Fail>{error}</Fail>
  return (
    <section>
      <h1 className="font-head text-4xl font-semibold tracking-tight">Tracker</h1>
      <Note>Who you wrote to and what happened next. Set the status by hand.</Note>
      {!data.length && <p className="mt-8">Nothing here yet. Open a person and write an email.</p>}
      <ul className="mt-4">{data.map((t) => <Line key={t.id} t={t} />)}</ul>
    </section>
  )
}
