import { z } from "zod"
const req = (name: string) => z.string(`Please enter a ${name}`).trim()
export const create = z.object({ founderId: z.uuid("Please enter a valid founderId") })
export const edit = z.object({
  subject: req("subject").min(1, "Please enter a subject").max(150, "Please enter at most 150 characters for the subject"),
  body: req("email").min(1, "Please enter the email text").max(3000, "Please enter at most 3000 characters for the email"),
  status: z.enum(["drafted", "sent", "replied", "meeting", "noresponse"], "Please enter a valid status, for example sent"),
  followup: z.string("Please enter a follow up date").regex(/^(\d{4}-\d{2}-\d{2})?$/, "Please enter a follow up date like 2026-12-20"),
  note: req("note").max(300, "Please enter at most 300 characters for the note"),
}).partial()
export type Edit = z.infer<typeof edit>
