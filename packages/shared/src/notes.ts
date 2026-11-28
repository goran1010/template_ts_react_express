import { z } from "zod";

const NOTE_TITLE_MAX_LENGTH = 100;
const NOTE_CONTENT_MAX_LENGTH = 1000;

const createNoteInputSchema = z.strictObject({
  title: z.string().trim().min(1).max(NOTE_TITLE_MAX_LENGTH),
  content: z.string().trim().max(NOTE_CONTENT_MAX_LENGTH).default(""),
});

// as the webapp receives it: dates arrive as ISO strings
const noteSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

type CreateNoteInput = z.input<typeof createNoteInputSchema>;
type Note = z.infer<typeof noteSchema>;

export {
  NOTE_TITLE_MAX_LENGTH,
  NOTE_CONTENT_MAX_LENGTH,
  createNoteInputSchema,
  noteSchema,
};
export type { CreateNoteInput, Note };
