import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(2),
  content: z.string().min(1),
  mediaUrl: z.string().url().optional(),
  scheduledAt: z.string().datetime().optional(),
});

export const updatePostSchema = createPostSchema.partial();