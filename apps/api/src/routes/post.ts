import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { createPost, listPosts, updatePost, deletePost } from "../controllers/post";

const router = Router();

router.use(requireAuth);

router.post("/", createPost);
router.get("/", listPosts);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

export default router;