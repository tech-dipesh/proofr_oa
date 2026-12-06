import type { ReactNode } from "react"
export const field = "min-h-11 w-full border-0 border-b border-mute bg-transparent py-2 text-base text-ink"
export const button = "inline-flex min-h-11 items-center bg-primary px-5 font-semibold text-white disabled:opacity-50"
export const quiet = "inline-flex min-h-11 items-center px-1 text-ink underline underline-offset-4 disabled:opacity-50"
export const Label = ({ children }: { children: ReactNode }) => <span className="mb-1 block font-mono text-xs text-mute">{children}</span>
export const Note = ({ children }: { children: ReactNode }) => <p className="text-sm text-mute">{children}</p>
export const Fail = ({ children }: { children: ReactNode }) => <p role="alert" className="text-sm text-ink underline decoration-primary underline-offset-4">{children}</p>
export const area = "min-h-72 w-full border border-mute bg-transparent p-3 text-base text-ink"
