import express from "express";
import { createComment, getPostComments, deleteComment } from "../controllers/comment.controller.js";

const router = express.Router();

// Create a comment
router.post("/create-comment", createComment);

// Get all comments for a post
router.get("/:postId", getPostComments);

// Delete a comment
router.delete("/:commentId", deleteComment);

export default router;
