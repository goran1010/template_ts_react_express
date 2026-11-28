import { prisma } from "../db/prisma.js";
import { sendError, sendSuccess } from "../utils/response.js";
import * as noteValidation from "../validation/noteValidation.js";

import type { Request, Response } from "express";

async function getNotes(_req: Request, res: Response) {
  const notes = await prisma.note.findMany({
    orderBy: { createdAt: "desc" },
  });

  sendSuccess(res, {
    message: "Notes retrieved successfully.",
    data: notes,
  });
}

async function getNoteById(req: Request, res: Response) {
  const { id } = noteValidation.getNoteById(req.params);

  const note = await prisma.note.findUnique({ where: { id } });
  if (!note) {
    sendError(res, {
      status: 404,
      code: "NOT_FOUND",
      message: "Note not found.",
    });
    return;
  }

  sendSuccess(res, {
    message: "Note retrieved successfully.",
    data: note,
  });
}

async function createNote(req: Request, res: Response) {
  const data = noteValidation.createNote(req.body);

  const note = await prisma.note.create({ data });

  sendSuccess(res, {
    status: 201,
    message: "Note created.",
    data: note,
  });
}

async function deleteNote(req: Request, res: Response) {
  const { id } = noteValidation.deleteNote(req.params);

  const { count } = await prisma.note.deleteMany({ where: { id } });
  if (count === 0) {
    sendError(res, {
      status: 404,
      code: "NOT_FOUND",
      message: "Note not found.",
    });
    return;
  }

  sendSuccess(res, {
    message: "Note deleted.",
  });
}

export { getNotes, getNoteById, createNote, deleteNote };
