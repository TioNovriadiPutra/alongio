import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes";
import { env } from "./config/env";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

if (!env.isVercel) {
  app.listen(env.port, () => {
    console.log(`Alongio email service running on http://localhost:${env.port}`);
  });
}

export default app;
