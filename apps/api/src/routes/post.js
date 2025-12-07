"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const post_1 = require("../controllers/post");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.post("/", post_1.createPost);
router.get("/", post_1.listPosts);
router.put("/:id", post_1.updatePost);
router.delete("/:id", post_1.deletePost);
exports.default = router;
//# sourceMappingURL=post.js.map