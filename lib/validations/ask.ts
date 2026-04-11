import { z } from "zod"

export const AskSchema = z.object({
  question: z
    .string()
    .min(1, "Question is required")
    .max(4000, "Question must be 4000 characters or fewer"),
  conversation_id: z.string().nullish(),
  model: z.string().nullish(),
})

export type AskInput = z.infer<typeof AskSchema>
