import { z } from "zod";
import { createNoteInputSchema } from "@my-app/shared";
import { parseRequest } from "./parseRequest.js";

const positiveIdParam = z
  .string()
  .trim()
  .transform(Number)
  .pipe(z.number().int().positive());

const idParamsSchema = z.strictObject({ id: positiveIdParam });

function getNoteById(input: unknown) {
  return parseRequest(idParamsSchema, input);
}

function createNote(input: unknown) {
  return parseRequest(createNoteInputSchema, input);
}

function deleteNote(input: unknown) {
  return parseRequest(idParamsSchema, input);
}

export { getNoteById, createNote, deleteNote };
