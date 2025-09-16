import { Router } from "express";
import prisma from "../db";
import redis from "../cache/redis";

const router = Router();

router.get("/:code", async (req, res) => {
  const code = req.params.code;
  const cacheKey = `link:${code}`;

  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      // push analytics event (fire-and-forget)
      redis.lpush(
        "events",
        JSON.stringify({ code, ts: Date.now(), ip: req.ip })
      );
      return res.redirect(301, cached);
    }

    const record = await prisma.url.findUnique({ where: { shortCode: code } });
    if (!record) return res.status(404).send("Not found");

    await redis.set(cacheKey, record.original);
    redis.lpush("events", JSON.stringify({ code, ts: Date.now(), ip: req.ip }));
    return res.redirect(301, record.original);
  } catch (err) {
    console.error("redirect error", err);
    return res.status(500).send("Server error");
  }
});

export default router;
