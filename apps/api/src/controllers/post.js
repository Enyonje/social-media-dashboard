"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPost = createPost;
exports.listPosts = listPosts;
exports.updatePost = updatePost;
exports.deletePost = deletePost;
const prisma_1 = require("../lib/prisma");
const post_1 = require("../schemas/post");
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const connection = new ioredis_1.default();
const postQueue = new bullmq_1.Queue("posts", { connection });
async function createPost(req, res) {
    const parsed = post_1.createPostSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { title, content, mediaUrl, scheduledAt } = parsed.data;
    const post = await prisma_1.prisma.post.create({
        data: {
            title,
            content,
            mediaUrl,
            scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
            authorId: req.userId, // set by auth middleware
            organizationId: req.orgId, // set by org middleware
            status: scheduledAt ? "SCHEDULED" : "DRAFT",
        },
    });
    // enqueue job if scheduled
    if (scheduledAt) {
        const delay = new Date(scheduledAt).getTime() - Date.now();
        await postQueue.add("publish", { postId: post.id }, { delay });
    }
    return res.status(201).json(post);
}
async function listPosts(req, res) {
    const posts = await prisma_1.prisma.post.findMany({
        where: { organizationId: req.orgId },
        orderBy: { createdAt: "desc" },
        take: 20,
    });
    return res.json(posts);
}
async function updatePost(req, res) {
    const parsed = post_1.updatePostSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const post = await prisma_1.prisma.post.update({
        where: { id: req.params.id },
        data: parsed.data,
    });
    return res.json(post);
}
async function deletePost(req, res) {
    await prisma_1.prisma.post.delete({ where: { id: req.params.id } });
    return res.status(204).send();
}
//# sourceMappingURL=post.js.map