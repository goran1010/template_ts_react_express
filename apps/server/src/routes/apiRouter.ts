import { Router } from "express";
const apiRouter = Router();

import { notesRouter } from "./notesRouter.js";
import { usersRouter } from "./usersRouter.js";

apiRouter.use("/notes", notesRouter);

apiRouter.use("/users", usersRouter);

export { apiRouter };
