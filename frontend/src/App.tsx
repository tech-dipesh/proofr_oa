import { NavLink, Outlet } from "react-router"
const link = ({ isActive }: { isActive: boolean }) => `font-mono text-sm min-h-11 inline-flex items-center ${isActive ? "text-ink underline underline-offset-4" : "text-mute"}`
export default function App() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 pb-24">
      <nav className="flex gap-6">
        <NavLink to="/" end className={link}>profile</NavLink>
        <NavLink to="/people" className={link}>people</NavLink>
        <NavLink to="/track" className={link}>tracker</NavLink>
      </nav>
      <main className="pt-8"><Outlet /></main>
    </div>
  )
}
