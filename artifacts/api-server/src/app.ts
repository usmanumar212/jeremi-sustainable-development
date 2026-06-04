import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { createSessionMiddleware } from "./lib/session";
import { requireAdminAuth } from "./middlewares/require-admin-auth";

const app: Express = express();

app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", createSessionMiddleware());

// Gate every /api/admin/* endpoint behind session auth.
// /api/auth/login, /api/auth/logout, /api/auth/me remain public.
app.use("/api/admin", requireAdminAuth);

app.use("/api", router);

export default app;
