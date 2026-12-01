import crypto from "crypto";
import { readDB, writeDB } from "../utils/readWriteJson.js";

const STATUSES = ["todo", "in_progress", "in_review", "completed"];

// Tasks store a snapshot of the assignee so cards can show a name without another lookup.
const toAssignee = (user) => ({
	id: user.id,
	firstName: user.firstName,
	lastName: user.lastName,
	role: user.role,
});

const isOwnTask = (task, user) => task.assignedTo?.id === user.id;

export const getTasks = (req, res) => {
	try {
		const { tasks } = readDB();
		const visible =
			req.user.role === "admin"
				? tasks
				: tasks.filter((task) => isOwnTask(task, req.user));
		res.json(visible);
	} catch (error) {
		console.error("Error in getTasks:", error.message);
		res.status(500).json({ message: "Failed to fetch tasks" });
	}
};

export const createTask = (req, res) => {
	try {
		const db = readDB();
		const { title, description, status, important, assignedTo } = req.body;

		if (!title?.trim()) {
			return res.status(400).json({ message: "Title is required" });
		}
		const assignee = db.users.find((u) => u.id === assignedTo);
		if (!assignee) {
			return res.status(400).json({ message: "Pick a user to assign the task to" });
		}

		const newTask = {
			id: crypto.randomUUID(),
			title: title.trim(),
			description: description ?? "",
			status: STATUSES.includes(status) ? status : "todo",
			important: Boolean(important),
			assignedTo: toAssignee(assignee),
			createdBy: req.user.id,
			startTime: new Date().toISOString(),
		};

		db.tasks.push(newTask);
		writeDB(db);
		res.status(201).json(newTask);
	} catch (error) {
		console.error("Error in createTask:", error.message);
		res.status(500).json({ message: "Failed to create task" });
	}
};

export const updateTask = (req, res) => {
	try {
		const { id } = req.params;
		const db = readDB();
		const index = db.tasks.findIndex((task) => task.id === id);
		if (index === -1) {
			return res.status(404).json({ message: "Task not found" });
		}
		const task = db.tasks[index];
		const isAdmin = req.user.role === "admin";

		// Clients may only move their own tasks between columns.
		if (!isAdmin && !isOwnTask(task, req.user)) {
			return res.status(404).json({ message: "Task not found" });
		}
		const allowed = isAdmin
			? ["title", "description", "status", "important", "assignedTo"]
			: ["status"];

		const updates = {};
		for (const key of allowed) {
			if (key in req.body) updates[key] = req.body[key];
		}

		if ("status" in updates && !STATUSES.includes(updates.status)) {
			return res.status(400).json({ message: "Invalid status" });
		}
		if ("title" in updates) {
			if (!String(updates.title).trim()) {
				return res.status(400).json({ message: "Title is required" });
			}
			updates.title = String(updates.title).trim();
		}
		if ("important" in updates) {
			updates.important = Boolean(updates.important);
		}
		if ("assignedTo" in updates) {
			const assignee = db.users.find((u) => u.id === updates.assignedTo);
			if (!assignee) {
				return res.status(400).json({ message: "Assigned user not found" });
			}
			updates.assignedTo = toAssignee(assignee);
		}

		const updatedTask = { ...task, ...updates };
		db.tasks[index] = updatedTask;
		writeDB(db);
		res.json(updatedTask);
	} catch (error) {
		console.error("Error in updateTask:", error.message);
		res.status(500).json({ message: "Failed to update task" });
	}
};

export const deleteTask = (req, res) => {
	try {
		const { id } = req.params;
		const db = readDB();
		const index = db.tasks.findIndex((task) => task.id === id);
		if (index === -1) {
			return res.status(404).json({ message: "Task not found" });
		}
		db.tasks.splice(index, 1);
		writeDB(db);
		res.json({ message: "Task deleted successfully" });
	} catch (error) {
		console.error("Error in deleteTask:", error.message);
		res.status(500).json({ message: "Failed to delete task" });
	}
};
