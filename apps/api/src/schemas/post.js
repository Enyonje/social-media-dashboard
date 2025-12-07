"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePostSchema = exports.createPostSchema = void 0;
const zod_1 = require("zod");
exports.createPostSchema = zod_1.z.object({
    title: zod_1.z.string().min(2),
    content: zod_1.z.string().min(1),
    mediaUrl: zod_1.z.string().url().optional(),
    scheduledAt: zod_1.z.string().datetime().optional(),
});
exports.updatePostSchema = exports.createPostSchema.partial();
//# sourceMappingURL=post.js.map