import { apiFetch } from "./client";

export const fetchUsers = () => apiFetch("/api/users");
