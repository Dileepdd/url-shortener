import { Router } from "express";
import prisma from "../db";
import redis from "../cache/redis";
import { customAlphabet } from "nanoid";
import { isValidUrl } from "../utils/url";

const router = Router();
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const nano = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  6
);
const ALIAS_RE = /^[0-9A-Za-z_-]{3,64}$/;

router.post("/", async (req, res) => {
  const { url, customAlias } = req.body as {
    url?: string;
    customAlias?: string;
  };
  if (!url || !isValidUrl(url))
    return res.status(400).json({ error: "invalid url" });

  try {
    if (customAlias) {
      if (!ALIAS_RE.test(customAlias))
        return res.status(400).json({ error: "invalid alias format" });
      // try to create
      const created = await prisma.url.create({
        data: { original: url, shortCode: customAlias },
      });
      await redis.set(`link:${customAlias}`, url);
      return res.json({ shortUrl: `${BASE_URL}/${created.shortCode}` });
    }

    // generate nonce and ensure uniqueness
    let code = nano();
    // ensure uniqueness by attempting creation; if conflict, retry
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const created = await prisma.url.create({
          data: { original: url, shortCode: code },
        });
        await redis.set(`link:${created.shortCode}`, url);
        return res.json({ shortUrl: `${BASE_URL}/${created.shortCode}` });
      } catch (err: any) {
        // unique constraint violation => retry
        if (err?.code === "P2002") {
          code = nano();
          continue;
        }
        throw err;
      }
    }

    return res.status(500).json({ error: "could not generate unique code" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error" });
  }
});

export default router;
