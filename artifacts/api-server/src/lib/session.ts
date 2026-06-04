import session, { type SessionOptions } from "express-session";
import connectPgSimple from "connect-pg-simple";
import type { RequestHandler } from "express";

declare module "express-session" {
  interface SessionData {
    isAdmin?: boolean;
    email?: string;
  }
}

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function createSessionMiddleware(): RequestHandler {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is required");
  }

  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  const PgStore = connectPgSimple(session);
  const store = new PgStore({
    conString: databaseUrl,
    createTableIfMissing: false,
    tableName: "user_sessions",
  });

  const isProd = process.env["NODE_ENV"] === "production";

  const opts: SessionOptions = {
    store,
    secret,
    name: "jeremi.sid",
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: ONE_WEEK_MS,
      path: "/",
    },
  };

  return session(opts);
}
