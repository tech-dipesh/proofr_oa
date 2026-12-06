import type { ErrorRequestHandler, RequestHandler } from "express"
export const withCatch = (fn: RequestHandler): RequestHandler => async (req, res, next) => {
  try { await fn(req, res, next) } catch (err) { next(err) }
}
export const errorHandler: ErrorRequestHandler = (err: Error & { status?: number }, _req, res, _next) => {
  console.error(err)
  const status = err.status ?? 500
  res.status(status).json({ error: status < 500 ? err.message : "something went wrong" })
}
