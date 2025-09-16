import express from "express";
import helmet from "helmet";
import rateLimit from "./middleware/rateLimiter";
import shortenRouter from "./routes/shorten";
import redirectRouter from "./routes/redirect";

const app = express();
app.use(helmet());
app.use(express.json());
app.use(rateLimit);

app.use("/api/v1/shorten", shortenRouter);
app.use("/", redirectRouter);

app.get("/health", (_, res) => res.json({ ok: true }));

export default app;
