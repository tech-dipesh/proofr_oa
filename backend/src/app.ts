import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import { env } from "@/infra/env"
import { errorHandler } from "@/infra/errors"
import { session } from "@/infra/session"
import outreachRouter from "@/outreach/routes"
import peopleRouter from "@/people/routes"
import profileRouter from "@/profile/routes"
export const app = express()
app.use(cors({ origin: env.WEB, credentials: true }))
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())
app.get("/health", (_req, res) => { res.json({ ok: true }) })
app.use(session)
app.use("/profile", profileRouter)
app.use("/people", peopleRouter)
app.use("/outreach", outreachRouter)
app.use(errorHandler)
