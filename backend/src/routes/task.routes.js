import express from "express";
import {
	createTask,
	getTasks,
	deleteTask,
	updateTask,
} from "../controllers/task.controller.js";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", getTasks); // admin: all tasks, client: only their own
router.post("/", requireAdmin, createTask);
router.patch("/:id", updateTask); // admin: any field, client: status of own task
router.delete("/:id", requireAdmin, deleteTask);

export default router;
