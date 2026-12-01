import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";
import checkupRoute from "./routes/checkup.route.js";
import userRoutes from "./routes/users.routes.js";

const app = express();

// Comma-separated list in FRONTEND_URL overrides the defaults.
const allowedOrigins = process.env.FRONTEND_URL
	? process.env.FRONTEND_URL.split(",").map((o) => o.trim())
	: [
			"https://kunban-board-five.vercel.app",
			"http://localhost:5173",
			"http://127.0.0.1:5173",
		];

app.use(
	cors({
		origin: allowedOrigins,
		credentials: true,
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
	}),
);

app.use(express.json());

app.use((req, res, next) => {
	console.log(`${req.method} ${req.path}`);
	next();
});

app.use("/", checkupRoute);
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

export default app;
