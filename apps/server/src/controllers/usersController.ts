import { prisma } from "../db/prisma.js";
import { sendError, sendSuccess } from "../utils/response.js";

import type { Request, Response } from "express";

function getCurrentUser(req: Request, res: Response) {
  const user = req.authSession?.user;

  if (!user) {
    sendError(res, {
      status: 401,
      code: "AUTH_REQUIRED",
      message: "Authentication required: log in and try again.",
    });
    return;
  }

  sendSuccess(res, {
    message: "Current user retrieved successfully.",
    data: user,
  });
}

async function getUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  sendSuccess(res, {
    message: "Users retrieved successfully.",
    data: users,
  });
}

export { getCurrentUser, getUsers };
