import axios from "axios"
import { useEffect, useState } from "react"
export const api = axios.create({ baseURL: import.meta.env.VITE_API, withCredentials: true, timeout: 15000 })
export function msg(err: unknown) {
  if (!axios.isAxiosError<{ error?: unknown }>(err)) return "Something went wrong, please try again"
  if (!err.response) return "Could not reach the server, is the api running?"
  const e = err.response.data.error
  if (typeof e === "string") return e
  if (e && typeof e === "object" && "fieldErrors" in e) {
    const first = Object.values(e.fieldErrors as Record<string, string[]>)[0]?.[0]
    if (first) return first
  }
  return "Please check the fields and try again"
}
export function useFetchData<T>(url: string) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<string>()
  const [n, setN] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => { controller.abort(); setError("The request timed out, please try again") }, 15000)
    const load = async () => {
      try { setData((await api.get<T>(url, { signal: controller.signal })).data); setError(undefined) } catch (err) { if (!axios.isCancel(err)) setError(msg(err)) } finally { clearTimeout(timer) }
    }
    void load()
    return () => { clearTimeout(timer); controller.abort() }
  }, [url, n])
  return { data, error, loading: !data && !error, reload: () => { setN((v) => v + 1) } }
}
