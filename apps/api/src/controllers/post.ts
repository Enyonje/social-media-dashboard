import { prisma } from "../lib/prisma";
import { createPostSchema, updatePostSchema } from "../schemas/post";
import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis();
const postQueue = new Queue("posts", { connection });

export async function createPost(req: any, res: any) {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { title, content, mediaUrl, scheduledAt } = parsed.data;

  const post = await prisma.post.create({
    data: {
      title,
      content,
      mediaUrl,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      authorId: req.userId,          // set by auth middleware
      organizationId: req.orgId,     // set by org middleware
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

export async function listPosts(req: any, res: any) {
  const posts = await prisma.post.findMany({
    where: { organizationId: req.orgId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return res.json(posts);
}

export async function updatePost(req: any, res: any) {
  const parsed = updatePostSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const post = await prisma.post.update({
    where: { id: req.params.id },
    data: parsed.data,
  });

  return res.json(post);
}

export async function deletePost(req: any, res: any) {
  await prisma.post.delete({ where: { id: req.params.id } });
  return res.status(204).send();
}