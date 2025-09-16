import "dotenv/config";
import redis from "../cache/redis";
import prisma from "../db";

async function handleEvent(eventStr: string) {
  try {
    const ev = JSON.parse(eventStr) as {
      code: string;
      ts: number;
      ip?: string;
    };
    const code = ev.code;

    // increment redis aggregate counter (fast)
    await redis.hincrby("link:clicks", code, 1);

    // persist aggregate to Postgres (upsert)
    await prisma.url.updateMany({
      where: { shortCode: code },
      data: { clicks: { increment: 1 } },
    });
  } catch (err) {
    console.error("handleEvent error", err);
  }
}

async function run() {
  console.log("analytics worker started");
  while (true) {
    try {
      const r = await redis.brpop("events", 0);
      if (r && r[1]) {
        await handleEvent(r[1]);
      }
    } catch (err) {
      console.error("worker loop error", err);
      await new Promise((res) => setTimeout(res, 1000));
    }
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
