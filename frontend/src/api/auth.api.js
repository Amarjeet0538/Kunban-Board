import { apiFetch } from "./client";

export const loginUser = (data) =>
	apiFetch("/api/auth/login", { method: "POST", body: data });

export const signupUser = (data) =>
	apiFetch("/api/auth/signup", { method: "POST", body: data });
