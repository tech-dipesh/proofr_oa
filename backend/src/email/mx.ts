import { resolveMx } from "node:dns/promises"
export async function checkmx(domain: string) {
  try { return (await resolveMx(domain)).length > 0 } catch { return false }
}
