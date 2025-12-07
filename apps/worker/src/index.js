"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postQueue = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const connection = new ioredis_1.default();
// Queue definition (used by API to schedule jobs)
exports.postQueue = new bullmq_1.Queue("posts", { connection });
// Worker: listens for jobs and publishes scheduled posts
const worker = new bullmq_1.Worker("posts", async (job) => {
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
    }
    else {
        console.log(`⏳ Post ${postId} not ready yet`);
    }
}, { connection });
worker.on("completed", job => {
    console.log(`Job ${job.id} completed`);
});
worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed:`, err);
});
console.log("🚀 Worker started, listening for scheduled posts...");
//# sourceMappingURL=index.js.map