import type { NextFunction, Request, Response } from "express"
import { z } from "zod"
export const validate = (schema: z.ZodType, part: "body" | "params" = "body") => (req: Request, res: Response, next: NextFunction) => {
  const parsed = schema.safeParse(req[part])
  if (!parsed.success) { res.status(400).json({ error: z.flattenError(parsed.error) }); return }
  if (part === "body") req.body = parsed.data
  next()
}
