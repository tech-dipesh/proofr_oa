import { Router } from "express"
import multer from "multer"
import { z } from "zod"
import { withCatch } from "@/infra/errors"
import { validate } from "@/infra/validate"
import { parsecv, pdftext } from "@/profile/cv"
import { profile } from "@/profile/schema"
import type { ProfileInput } from "@/profile/schema"
import { current, load, save } from "@/profile/service"
const router = Router()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })
router.get("/", withCatch(async (req, res) => { res.json(await load(req.sid)) }))
router.put("/", validate(profile), withCatch(async (req, res) => { res.json(await save(req.sid, req.body as ProfileInput)) }))
router.post("/cv", upload.single("cv"), withCatch(async (req, res) => {
  const { file } = req
  if (!file) { res.status(400).json({ error: "Please upload your cv as a pdf" }); return }
  if (file.mimetype !== "application/pdf") { res.status(400).json({ error: "Please upload a pdf, other formats are not supported" }); return }
  const found = parsecv(await pdftext(file.buffer))
  const merged = profile.safeParse({ ...(await current(req.sid)), ...found })
  if (!merged.success) { res.status(422).json({ error: z.flattenError(merged.error) }); return }
  res.json(await save(req.sid, merged.data))
}))
export default router
