import { z } from "zod";
import { apiSuccessResponseSchema, noteSchema } from "@my-app/shared";

const notesResponseSchema = apiSuccessResponseSchema(z.array(noteSchema));
const noteResponseSchema = apiSuccessResponseSchema(noteSchema);

export { notesResponseSchema, noteResponseSchema };
export type { Note } from "@my-app/shared";
