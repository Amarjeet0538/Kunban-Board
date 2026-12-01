import { readDB, writeDB } from "../utils/readWriteJson.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../utils/jwt.js";

export const login = (req, res) => {
	const { email, password } = req.body;
	const db = readDB();
	const user = db.users.find(
		(guy) => guy.email === email && guy.password === password,
	);

	if (!user) {
		return res.status(401).json({ message: "Invalid credentials" });
	}

	const { password: _, ...safeUser } = user;

	const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
		expiresIn: "7d",
	});
	res.json({ ...safeUser, token });
};

export const signup = (req, res) => {
	const db = readDB();

	const { firstName, lastName, email, password, role } = req.body;

	if (!firstName || !email || !password) {
		return res.status(400).json({ message: "Name, email and password are required" });
	}
	const existingUser = db.users.find((u) => u.email === email);
	if (existingUser) {
		return res.status(400).json({ message: "User already exists" });
	}
	// Only known fields are stored, so a request can't inject extra properties.
	const newUser = {
		id: crypto.randomUUID(),
		firstName,
		lastName: lastName ?? "",
		email,
		password,
		role: role === "admin" ? "admin" : "client",
	};

	db.users.push(newUser);
	writeDB(db);
	const token = jwt.sign(
		{ userId: newUser.id, email: newUser.email },
		JWT_SECRET,
		{ expiresIn: "7d" },
	);

	const { password: _, ...safeUser } = newUser;

	res.status(201).json({
		message: "User created",
		...safeUser,
		token,
	});
};
