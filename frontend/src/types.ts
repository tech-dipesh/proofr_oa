export type Project = { name: string; about: string; skills: string[] }
export type Profile = { name: string; email: string; college: string; degree: string; school: string; city: string; skills: string[]; companies: string[]; interests: string[]; github: string; site: string; projects: Project[] }
export type Row = { id: string; name: string; role: string; score: number; why: string; email: string; kind: "verified" | "guessed"; mx: boolean; contacted: boolean; startup: { name: string; city: string; batch: string } }
export type People = { rows: Row[]; left: number }
export type Detail = { id: string; name: string; role: string; college: string | null; companies: string[]; source: string; email: string; kind: "verified" | "guessed"; mx: boolean; score: number; why: string; confidence: number; startup: { name: string; about: string; city: string; batch: string; source: string }; breakdown: { key: string; weight: number; points: number; used: boolean }[] }
export type Status = "drafted" | "sent" | "replied" | "meeting" | "noresponse"
export type Email = { id: string; subject: string; body: string; status: Status; sends: number; facts: string[]; words: number; warnings: string[]; person: { name: string; email: string; kind: string; startup: string } }
export type Track = { id: string; name: string; startup: string; status: Status; followup: string; note: string; updated: string }
