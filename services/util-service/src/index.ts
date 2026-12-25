import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import mediaRoutes from "./routes/mediaRoutes";
import sparkRoutes from "./routes/sparkRoutes";
import { env } from "./config/env";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow native mobile / non-browser clients (no Origin header) or explicitly allowlisted web origins.
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
  }),
);
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/media", mediaRoutes);
app.use("/api/sparks", sparkRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
    data: {},
  });
});

app.use(
  (
    err: { type?: string; status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    if (err?.type === "entity.too.large" || err?.status === 413) {
      res.status(413).json({
        success: false,
        message: "Request payload too large.",
        data: {},
      });
      return;
    }

    if (err instanceof SyntaxError && err?.status === 400) {
      res.status(400).json({
        success: false,
        message: "Invalid JSON payload.",
        data: {},
      });
      return;
    }

    console.error("[util-service] unhandled error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
      data: {},
    });
  },
);

if (!env.isVercel) {
  app.listen(env.port, () => {
    console.log(`Alongio util service running on http://localhost:${env.port}`);
  });
}

export default app;
