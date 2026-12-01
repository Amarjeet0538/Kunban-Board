import { BACKEND_URL } from "../utils/constants";
import { getToken, logout } from "../utils/auth";

// Shared fetch wrapper: adds JSON headers and the login token, and turns
// error responses into thrown Errors carrying the server's message.
export const apiFetch = async (path, { body, ...options } = {}) => {
	const token = getToken();
	const res = await fetch(`${BACKEND_URL}${path}`, {
		...options,
		headers: {
			"Content-Type": "application/json",
			...(token && { Authorization: `Bearer ${token}` }),
		},
		credentials: "include",
		body: body === undefined ? undefined : JSON.stringify(body),
	});

	const data = await res.json().catch(() => ({}));

	// A rejected token on a protected route means the session is gone: send the user to log in again.
	if (res.status === 401 && token && !path.startsWith("/api/auth")) {
		logout();
		window.location.assign("/login?expired=1");
	}
	if (!res.ok) {
		throw new Error(data.message || `Request failed (${res.status})`);
	}
	return data;
};
