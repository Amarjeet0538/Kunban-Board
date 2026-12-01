// Must be the first import: ES module imports run before this file's code,
// so a plain dotenv.config() call would run after app.js had already read process.env.
import "dotenv/config";

import app from "./app.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, (err) => {
	if (err) {
		console.error(`Could not start on port ${PORT}:`, err.message);
		process.exit(1);
	}
	console.log(`Backend running on http://localhost:${PORT}`);
});
