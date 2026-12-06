import type { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { db } from "@/infra/db"
import { env } from "@/infra/env"
declare module "express-serve-static-core" { interface Request { sid: string } }
const prod = env.NODE_ENV === "production"
export const setcookie = (res: Response, name: string, value: string) => res.cookie(name, value, { httpOnly: true, secure: prod, sameSite: prod ? "none" : "lax", maxAge: 1000 * 60 * 60 * 24 * 30 })
export async function session(req: Request, res: Response, next: NextFunction) {
  const raw: unknown = req.cookies.sid
  const id = z.uuid().safeParse(raw)
  const known = id.success ? await db.session.findUnique({ where: { id: id.data } }) : null
  const row = known ?? await db.session.create({ data: {} })
  if (!known) setcookie(res, "sid", row.id)
  req.sid = row.id
  next()
}
