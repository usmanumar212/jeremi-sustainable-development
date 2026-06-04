import type { RequestHandler } from "express";

export const requireAdminAuth: RequestHandler = (req, res, next) => {
  if (req.session?.isAdmin) {
    next();
    return;
  }
  res.status(401).json({ error: "Unauthorized" });
};
