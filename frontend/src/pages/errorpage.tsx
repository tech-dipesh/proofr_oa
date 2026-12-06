import { Link } from "react-router"
export default function Errorpage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-head text-3xl font-semibold">That page is not here</h1>
      <Link to="/" className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">Back to your profile</Link>
    </div>
  )
}
