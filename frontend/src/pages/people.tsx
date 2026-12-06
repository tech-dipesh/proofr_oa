import { Link } from "react-router"
import { useFetchData } from "@/lib/api"
import { Fail, Note, quiet } from "@/pages/ui"
import type { Row } from "@/types"
export function Component() {
  const { data, error, loading } = useFetchData<Row[]>("/people")
  if (loading) return <Note>Loading</Note>
  if (error || !data) return <div><Fail>{error}</Fail><Link to="/" className={quiet}>Go to your profile</Link></div>
  return (
    <section>
      <h1 className="font-head text-4xl font-semibold tracking-tight">People</h1>
      <Note>Ranked for your profile. Open one to see why.</Note>
      {!data.length && <p className="mt-8">No people yet. Run pn seed in the api folder.</p>}
      <ol className="mt-6">
        {data.map((r) => (
          <li key={r.id}>
            <Link to={`/people/${r.id}`} className="flex min-h-11 items-baseline justify-between gap-4 py-3">
              <span><strong>{r.name}</strong>, {r.startup.name}<span className="block text-sm text-mute">{r.why}</span></span>
              <span className="font-mono text-sm">{r.score}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
