import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
// ...existing imports and setup
import authRoutes from "./routes/auth";
import postRoutes from "./routes/post";

app.use("/posts", postRoutes);

app.use("/auth", authRoutes);

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.APP_URL, credentials: true }));
app.use(express.json());

app.get("/health", (_, res) => res.json({ ok: true }));

const port = Number(process.env.API_PORT) || 4000;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});