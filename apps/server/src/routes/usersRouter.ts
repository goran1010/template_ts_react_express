import { Router } from "express";
const usersRouter = Router();

import * as usersController from "../controllers/usersController.js";
import { isAuthenticated } from "../auth/isAuthenticated.js";
import { isAdmin } from "../auth/isAdmin.js";

usersRouter.get("/me", isAuthenticated, usersController.getCurrentUser);

usersRouter.get("/", isAdmin, usersController.getUsers);

export { usersRouter };
