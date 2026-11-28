import { Router } from "express";
const notesRouter = Router();

import * as notesController from "../controllers/notesController.js";

notesRouter.get("/", notesController.getNotes);

notesRouter.get("/:id", notesController.getNoteById);

notesRouter.post("/", notesController.createNote);

notesRouter.delete("/:id", notesController.deleteNote);

export { notesRouter };
