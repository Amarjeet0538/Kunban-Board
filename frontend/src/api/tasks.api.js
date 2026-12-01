import { apiFetch } from "./client";

// The server decides what you see: admins get every task, clients only their own.
export const fetchTasks = () => apiFetch("/api/tasks");

export const createTask = (taskData) =>
	apiFetch("/api/tasks", { method: "POST", body: taskData });

export const updateTask = (taskId, updatedFields) =>
	apiFetch(`/api/tasks/${taskId}`, { method: "PATCH", body: updatedFields });

export const deleteTask = (taskId) =>
	apiFetch(`/api/tasks/${taskId}`, { method: "DELETE" });
