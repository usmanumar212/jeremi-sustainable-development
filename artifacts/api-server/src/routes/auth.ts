import { Router, type IRouter } from "express";
import { timingSafeEqual } from "node:crypto";

const router: IRouter = Router();

const ADMIN_EMAIL = "info@jeremidevelopment.com";

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

router.post("/auth/login", (req, res): void => {
  const adminPassword = process.env["ADMIN_PASSWORD"];
  if (!adminPassword) {
    req.log.error("ADMIN_PASSWORD is not configured");
    res.status(500).json({ error: "Server misconfigured" });
    return;
  }

  const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const emailOk = safeEqual(email, ADMIN_EMAIL.toLowerCase());
  const passOk = email.length > 0 && safeEqual(password, adminPassword);

  if (!emailOk || !passOk) {
    req.log.warn({ email }, "Failed admin login attempt");
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  req.session.regenerate((err) => {
    if (err) {
      req.log.error({ err }, "Session regenerate failed");
      res.status(500).json({ error: "Session error" });
      return;
    }
    req.session.isAdmin = true;
    req.session.email = ADMIN_EMAIL;
    req.session.save((saveErr) => {
      if (saveErr) {
        req.log.error({ err: saveErr }, "Session save failed");
        res.status(500).json({ error: "Session error" });
        return;
      }
      res.json({ email: ADMIN_EMAIL });
    });
  });
});

router.post("/auth/logout", (req, res): void => {
  req.session.destroy((err) => {
    if (err) {
      req.log.error({ err }, "Session destroy failed");
      res.status(500).json({ error: "Session error" });
      return;
    }
    res.clearCookie("jeremi.sid", { path: "/" });
    res.json({ ok: true });
  });
});

router.get("/auth/me", (req, res): void => {
  if (req.session?.isAdmin && req.session.email) {
    res.json({ email: req.session.email });
    return;
  }
  res.status(401).json({ error: "Unauthorized" });
});

export default router;
