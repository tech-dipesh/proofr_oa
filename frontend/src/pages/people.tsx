import { useState } from "react"
import { Link } from "react-router"
import { useFetchData } from "@/lib/api"
import { Fail, Note, quiet } from "@/pages/ui"
import type { People } from "@/types"
export function Component() {
  const [all, setAll] = useState(false)
  const { data, error, loading } = useFetchData<People>(all ? "/people?all=1" : "/people")
  if (loading) return <Note>Loading</Note>
  if (error || !data) return <div><Fail>{error}</Fail><Link to="/" className={quiet}>Go to your profile</Link></div>
  return (
    <section>
      <h1 className="font-head text-4xl font-semibold tracking-tight">People</h1>
      <Note>{all ? "Everyone, ranked for your profile." : `Today's ${data.rows.length}, from ${data.left} people you have not written to yet.`}</Note>
      <button className={quiet} onClick={() => { setAll(!all) }}>{all ? "show today's batch" : "show everyone"}</button>
      {!data.rows.length && <p className="mt-4">{data.left ? "No people yet. Run pnpm seed in the api folder." : "You have written to everyone. Check the tracker."}</p>}
      <ol className="mt-6">
        {data.rows.map((r) => (
          <li key={r.id}>
            <Link to={`/people/${r.id}`} className="flex min-h-11 items-baseline justify-between gap-4 py-3">
              <span><strong>{r.name}</strong>, {r.startup.name}{r.contacted && <span className="font-mono text-xs text-mute"> contacted</span>}<span className="block text-sm text-mute">{r.why}</span></span>
              <span className="font-mono text-sm">{r.score}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
