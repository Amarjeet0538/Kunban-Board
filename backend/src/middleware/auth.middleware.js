import jwt from "jsonwebtoken";
import { readDB } from "../utils/readWriteJson.js";
import { JWT_SECRET } from "../utils/jwt.js";

// Verifies the Bearer token and attaches the current user (without password) as req.user.
// The role is read from the DB, not the token, so role changes apply immediately.
export const requireAuth = (req, res, next) => {
	const header = req.headers.authorization || "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : null;
	if (!token) {
		return res.status(401).json({ message: "Not logged in" });
	}

	let payload;
	try {
		payload = jwt.verify(token, JWT_SECRET);
	} catch {
		return res.status(401).json({ message: "Session expired, please log in again" });
	}

	const user = readDB().users.find((u) => u.id === payload.userId);
	if (!user) {
		return res.status(401).json({ message: "User no longer exists" });
	}

	const { password: _, ...safeUser } = user;
	req.user = safeUser;
	next();
};

export const requireAdmin = (req, res, next) => {
	if (req.user?.role !== "admin") {
		return res.status(403).json({ message: "Admins only" });
	}
	next();
};
