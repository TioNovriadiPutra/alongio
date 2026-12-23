import express from "express";
import cors from "cors";
import helmet from "helmet";
import mediaRoutes from "./routes/mediaRoutes";
import { env } from "./config/env";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/media", mediaRoutes);

if (!env.isVercel) {
  app.listen(env.port, () => {
    console.log(`Alongio util service running on http://localhost:${env.port}`);
  });
}

export default app;
