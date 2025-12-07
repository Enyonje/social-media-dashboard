import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const connection = new IORedis();

// Queue definition (used by API to schedule jobs)
export const postQueue = new Queue("posts", { connection });

// Worker: listens for jobs and publishes scheduled posts
const worker = new Worker(
  "posts",
  async job => {
    const postId = job.data.postId;

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      console.log(`Post ${postId} not found`);
      return;
    }

    if (post.status === "SCHEDULED" && post.scheduledAt && post.scheduledAt <= new Date()) {
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date()
        }
      });
      console.log(`✅ Post ${postId} published at ${new Date().toISOString()}`);
    } else {
      console.log(`⏳ Post ${postId} not ready yet`);
    }
  },
  { connection }
);

worker.on("completed", job => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("🚀 Worker started, listening for scheduled posts...");