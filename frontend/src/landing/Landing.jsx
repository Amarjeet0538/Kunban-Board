import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Pencil, Plus, X } from "lucide-react";
import { getUser } from "../utils/auth";
import "./landing.css";

const REPO_URL = "https://github.com/Amarjeet0538/Kunban-Board";

const STATUSES = [
	{ id: "todo", label: "To do" },
	{ id: "in_progress", label: "In progress" },
	{ id: "in_review", label: "In review" },
	{ id: "completed", label: "Completed" },
];
const statusLabel = (id) => STATUSES.find((s) => s.id === id).label;

// Sample tasks, shaped like the records in backend/data/db.json.
const SAMPLE_TASKS = [
	{ id: "t1", title: "Update API documentation", who: "Jane Smith", start: "5 Jan, 11:00", important: false, status: "completed", description: "Make the docs match the latest endpoint changes." },
	{ id: "t2", title: "Optimize database queries", who: "John Doe", start: "6 Jan, 09:30", important: false, status: "in_review", description: "Speed up the search on the user log." },
	{ id: "t3", title: "Conduct user testing", who: "John Doe", start: "7 Jan, 14:00", important: true, status: "todo", description: "Gather feedback from five beta testers on the new navigation." },
	{ id: "t4", title: "Integrate Stripe payments", who: "Rahul Verma", start: "8 Jan, 10:00", important: true, status: "in_progress", description: "Set up payment intents and webhooks for the checkout flow." },
	{ id: "t5", title: "Create marketing assets", who: "Jane Smith", start: "8 Jan, 16:15", important: false, status: "in_review", description: "Social banners for the product launch." },
	{ id: "t6", title: "Finalize pricing tiers", who: "Amit Sharma", start: "9 Jan, 12:00", important: true, status: "in_progress", description: "Confirm subscription features with the sales team." },
	{ id: "t7", title: "Fix redirect after sign-in", who: "Rahul Verma", start: "10 Jan, 09:00", important: false, status: "todo", description: "Send people back to the board once their session is renewed." },
	{ id: "t8", title: "Write onboarding checklist", who: "Jane Smith", start: "10 Jan, 15:30", important: false, status: "todo", description: "Five steps a new member follows on day one." },
	{ id: "t9", title: "Back up the task file", who: "Amit Sharma", start: "11 Jan, 18:00", important: false, status: "completed", description: "Copy db.json somewhere safe every night." },
	{ id: "t10", title: "Touch drag on phones", who: "John Doe", start: "12 Jan, 11:45", important: false, status: "todo", description: "Let cards move between columns with a thumb." },
];

/* ---------- Product fragments (built like the real board) ---------- */

function TaskCard({ stage }) {
	return (
		<div className="kl-card" data-ui>
			<p className="kl-card-title">Integrate Stripe payments</p>
			<span className="kl-tag">#Important</span>
			{stage >= 2 && (
				<p className="kl-card-desc">Payment intents and webhooks for checkout.</p>
			)}
			{stage >= 1 && <p className="kl-card-meta">Start: 8 Jan, 10:00</p>}
			<p className="kl-card-who">
				<span className="kl-avatar" aria-hidden="true">
					{stage >= 1 ? "RV" : "?"}
				</span>
				{stage >= 1 ? "Rahul Verma" : "Unassigned"}
			</p>
			{stage === 3 && <p className="kl-card-done">Moved to Completed, 14 Jan</p>}
		</div>
	);
}

/* ---------- Sections ---------- */

function Hero() {
	const lines = ["Drag it", "to done"];
	return (
		<header className="kl-hero">
			<div className="kl-hero-top" />
			<div className="kl-hero-bottom" />
			{/* The second line is cut by the seam: its lower half is repainted white by ::after. */}
			<h1 className="kl-hl lines">
				{lines.map((l, i) => (
					<span className="line" key={l}>
						<span data-line data-text={l} style={{ "--i": i }}>
							{l}
						</span>
					</span>
				))}
			</h1>

			<nav className="kl-nav" aria-label="Main">
				<a href="#" className="kl-wordmark">
					kokuyo
				</a>
				{getUser() ? (
					<Link to="/dashboard" className="kl-btn kl-btn-accent">
						Open board
					</Link>
				) : (
					<Link to="/login" className="kl-btn kl-btn-accent">
						Sign in
					</Link>
				)}
			</nav>

			<p className="kl-hero-sub reveal-late">
				Kokuyo is a Kanban board for small teams. Admins create and assign tasks;
				everyone drags their own cards from To do to Completed.
			</p>
		</header>
	);
}

const STRIP = [
	{ cls: "f-light", clause: "First it lands in To do, flagged and unassigned." },
	{ cls: "f-blue", clause: "Then an admin gives it to someone." },
	{ cls: "f-red", clause: "Then it waits in review for a second look." },
	{ cls: "f-black", clause: "Then it's done, and the column counts it." },
];

function HowItWorks() {
	return (
		<section className="kl-strip" id="how" aria-labelledby="how-h">
			{STRIP.map((f, i) => (
				<div className={`kl-field ${f.cls}`} key={f.cls}>
					{i === 0 && (
						<h2 id="how-h" className="kl-strip-h rise">
							Four columns, no more
						</h2>
					)}
					<p className="kl-field-col rise" aria-hidden="true">
						{STATUSES[i].label}
					</p>
					<div className="kl-field-card rise">
						<TaskCard stage={i} />
					</div>
					<p className="kl-field-clause rise">{f.clause}</p>
				</div>
			))}
		</section>
	);
}

function Features() {
	return (
		<section className="kl-mosaic" id="roles" aria-labelledby="roles-h">
			<div className="kl-tile t-head f-light">
				<h2 id="roles-h" className="kl-mosaic-h rise">
					Who can do what
				</h2>
			</div>

			<div className="kl-tile t-assign f-blue rise">
				<div className="kl-zoom kl-zoom-assign" data-ui aria-hidden="true">
					<div className="kl-select">Assign to…</div>
					<ul className="kl-options">
						<li>Jane Smith (client)</li>
						<li className="is-hover">Rahul Verma (client)</li>
						<li>John Doe (client)</li>
						<li>Amit Sharma (admin)</li>
					</ul>
				</div>
				<div className="kl-cap">
					<h3>Admins assign the work</h3>
					<p>Every task goes to one person, picked from the team list.</p>
				</div>
			</div>

			<div className="kl-tile t-count f-black rise">
				<div className="kl-zoom kl-zoom-count" data-ui aria-hidden="true">
					IN REVIEW
					<span>(2)</span>
				</div>
				<div className="kl-cap">
					<h3>Columns count themselves</h3>
					<p>The number updates as cards move.</p>
				</div>
			</div>

			<div className="kl-tile t-login f-red rise">
				<div className="kl-zoom kl-zoom-login" data-ui aria-hidden="true">
					<Mail size="1em" />
					<span>jane@example.com</span>
				</div>
				<div className="kl-cap">
					<h3>Sign in or sign up</h3>
					<p>A token proves who you are on each request.</p>
				</div>
			</div>

			<div className="kl-tile t-flag f-surface rise">
				<div className="kl-zoom kl-zoom-flag" data-ui aria-hidden="true">
					<span className="kl-tag">#Important</span>
				</div>
				<div className="kl-cap">
					<h3>Flag what's urgent</h3>
					<p>One tick on the task marks it.</p>
				</div>
			</div>

			<div className="kl-tile t-edit f-navy rise">
				<div className="kl-zoom kl-zoom-edit" data-ui aria-hidden="true">
					<span className="kl-iconbtn is-hover">
						<Pencil size="1em" />
					</span>
					<span className="kl-iconbtn">
						<X size="1em" />
					</span>
				</div>
				<div className="kl-cap">
					<h3>Edit or delete on hover</h3>
					<p>Both buttons are for admins only.</p>
				</div>
			</div>

			<div className="kl-tile t-create f-red rise">
				<div className="kl-zoom kl-zoom-create" data-ui aria-hidden="true">
					<Plus size="1em" />
					Create
				</div>
				<div className="kl-cap">
					<h3>Only admins create tasks</h3>
					<p>The button sits at the foot of To do.</p>
				</div>
			</div>

			<div className="kl-tile t-own f-blue rise">
				<div className="kl-zoom kl-zoom-own" data-ui aria-hidden="true">
					<span className="kl-disc">JD</span>
					<span className="kl-disc">JS</span>
					<span className="kl-disc">RV</span>
				</div>
				<div className="kl-cap">
					<h3>Members see their own cards</h3>
					<p>A member's board shows only what's assigned to them.</p>
				</div>
			</div>
		</section>
	);
}

function Board() {
	const [tasks, setTasks] = useState(SAMPLE_TASKS);
	const [openId, setOpenId] = useState("t4");

	const counts = STATUSES.map((s) => ({
		...s,
		n: tasks.filter((t) => t.status === s.id).length,
	}));

	const move = (id, status) =>
		setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));

	return (
		<section className="kl-board-sec" id="board" aria-labelledby="board-h">
			<div className="kl-board-head">
				<h2 id="board-h" className="kl-board-h rise">
					Every task, one row each
				</h2>
				<p className="kl-board-counts rise" aria-live="polite">
					{counts.map((c) => (
						<span key={c.id}>
							{c.label} <b>{c.n}</b>
						</span>
					))}
				</p>
			</div>

			<ol className="kl-board" data-ui>
				{tasks.map((t) => {
					const open = t.id === openId;
					return (
						<li key={t.id} className={`kl-row${open ? " is-open" : ""}`}>
							<button
								type="button"
								className="kl-row-btn"
								aria-expanded={open}
								onClick={() => setOpenId(t.id)}
							>
								<span className="kl-row-name">{t.title}</span>
								<span className="kl-row-fact c6">{t.who}</span>
								<span className="kl-row-fact c8">{t.start}</span>
								<span className="kl-row-fact c10">{t.important ? "Important" : ""}</span>
								<span className={`kl-status s-${t.status}`}>{statusLabel(t.status)}</span>
							</button>
							{open && (
								<div className="kl-row-detail">
									<p>
										{t.description}
										<span className="kl-row-phone">
											{" "}
											Assigned to {t.who}, started {t.start}.
										</span>
									</p>
									<div className="kl-move" role="group" aria-label={`Move ${t.title}`}>
										{STATUSES.map((s) => (
											<button
												type="button"
												key={s.id}
												aria-pressed={t.status === s.id}
												onClick={() => move(t.id, s.id)}
											>
												{s.label}
											</button>
										))}
									</div>
								</div>
							)}
						</li>
					);
				})}
			</ol>
		</section>
	);
}

function Paper() {
	return (
		<section className="kl-paper" id="paper" aria-labelledby="paper-h">
			<figure className="kl-paper-main rise">
				<img
					src="/landing/sticky-notes-on-the-wall-of-the.jpg"
					width="1920"
					height="1280"
					alt="Hundreds of yellow, orange and white sticky notes covering an office wall"
					loading="lazy"
					decoding="async"
				/>
			</figure>
			<div className="kl-paper-bar">
				<h2 id="paper-h" className="rise">
					The wall, minus the wall
				</h2>
				<p className="rise">
					Kanban began as cards on a board. Kokuyo keeps the columns and the card,
					and drops the tape: the board lives at one address, and a card only moves
					when someone allowed to move it does.
				</p>
			</div>
			<figure className="kl-paper-pin pin-a rise">
				<img
					src="/landing/simples-quadro-kanban-03.jpg"
					width="1920"
					height="1440"
					alt="A hand-drawn three-column board on a flip pad, To do, Doing and Done in Portuguese, with sticky notes"
					loading="lazy"
					decoding="async"
				/>
			</figure>
			<figure className="kl-paper-pin pin-b rise">
				<img
					src="/landing/techstorm-posters-progress-day-1.jpg"
					width="1920"
					height="1440"
					alt="Task posters pinned in rows on a wall, each with a title and a description written by hand"
					loading="lazy"
					decoding="async"
				/>
			</figure>
		</section>
	);
}

const STACK = [
	["React 19 and Vite", "The board in your browser, with native drag and drop between columns."],
	["Express 5", "The API: tasks, users, sign-in and sign-up, all over JSON."],
	["JSON Web Tokens", "Sent with every request, so the server knows who is asking and what they may change."],
	["One JSON file", "Every user and task lives in db.json. There is no database to install."],
];

function Stack() {
	return (
		<section className="kl-stack" id="stack" aria-labelledby="stack-h">
			<h2 id="stack-h" className="kl-stack-h rise">
				What it runs on
			</h2>
			<ul className="kl-stack-list">
				{STACK.map(([name, what]) => (
					<li key={name} className="rise">
						<span className="kl-stack-name">{name}</span>
						<span className="kl-stack-what">{what}</span>
					</li>
				))}
			</ul>
		</section>
	);
}

function Cta() {
	const navigate = useNavigate();
	const [title, setTitle] = useState("Plan the launch week");
	const [important, setImportant] = useState(true);

	return (
		<section className="kl-cta" id="start" aria-labelledby="cta-h">
			<div className="kl-cta-copy">
				<h2 id="cta-h" className="kl-cta-h rise">
					Add your
					<br />
					first task
				</h2>
				<p className="rise">
					Sign in as an admin and the card lands in To do, assigned to whoever you
					pick. Members sign in and see it on their board.
				</p>
			</div>

			<form
				className="kl-dialog rise"
				data-ui
				onSubmit={(e) => {
					e.preventDefault();
					navigate(getUser() ? "/dashboard" : "/login");
				}}
			>
				<p className="kl-dialog-title">New task</p>
				<label className="kl-field-label" htmlFor="cta-title">
					Title
				</label>
				<input
					id="cta-title"
					className="kl-input"
					value={title}
					onChange={(e) => setTitle(e.target.value)}
				/>
				<label className="kl-field-label" htmlFor="cta-who">
					Assign to
				</label>
				<select id="cta-who" className="kl-input" defaultValue="u3">
					<option value="u2">John Doe (client)</option>
					<option value="u3">Jane Smith (client)</option>
					<option value="u4">Rahul Verma (client)</option>
				</select>
				<div className="kl-seg" role="group" aria-label="Priority">
					<button type="button" aria-pressed={!important} onClick={() => setImportant(false)}>
						Normal
					</button>
					<button type="button" aria-pressed={important} onClick={() => setImportant(true)}>
						Important
					</button>
				</div>
				<button type="submit" className="kl-dialog-go">
					{getUser() ? "Add" : "Sign in to add"} “{title.trim() || "your task"}”
				</button>
			</form>
		</section>
	);
}

function Footer() {
	return (
		<footer className="kl-foot" aria-labelledby="foot-h">
			<div className="kl-foot-top">
				<div className="kl-foot-inv">
					<h2 id="foot-h" className="rise">
						Run it on
						<br />
						your machine
					</h2>
					<pre className="rise">
						<code>{`cd backend  && pnpm install && pnpm start
cd frontend && pnpm install && pnpm dev`}</code>
					</pre>
					<a className="kl-btn kl-btn-light rise" href={REPO_URL}>
						Get the code
					</a>
				</div>
				<ul className="kl-foot-links">
					<li>
						<a href={REPO_URL}>GitHub</a>
					</li>
					<li>
						<Link to="/login">Sign in</Link>
					</li>
					<li>
						<a href="#board">Try the board</a>
					</li>
					<li>
						<a href="#stack">The stack</a>
					</li>
				</ul>
			</div>
			<p className="kl-foot-credits">
				Photographs: “Sticky notes on the wall of the Wikimedia Foundation office” by
				Ragesoss, CC BY 3.0; “Simples-Quadro-Kanban-03” by Marcos Costa Junior, CC BY-SA
				4.0; “Techstorm posters, progress day 1” by Ciell, CC BY-SA 4.0. All via Wikimedia
				Commons.
			</p>
			<div className="kl-foot-legal">
				<span>Kokuyo, a Kanban board built with React and Express</span>
				<span>Sample tasks shown for illustration</span>
			</div>
			<p className="kl-foot-name" aria-hidden="true">
				kokuyo
			</p>
		</footer>
	);
}

/* ---------- Page ---------- */

export default function Landing() {
	const root = useRef(null);

	useEffect(() => {
		const el = root.current;
		el.classList.add("js");
		const items = el.querySelectorAll(".rise");
		if (!("IntersectionObserver" in window)) {
			items.forEach((n) => n.classList.add("in"));
			return;
		}
		const io = new IntersectionObserver(
			(entries) => {
				entries.forEach((e) => {
					if (!e.isIntersecting) return;
					e.target.classList.add("in");
					io.unobserve(e.target);
				});
			},
			{ rootMargin: "0px 0px -8% 0px" },
		);
		// Stagger siblings inside each section.
		el.querySelectorAll("section, footer").forEach((sec) =>
			sec.querySelectorAll(".rise").forEach((n, i) => n.style.setProperty("--d", `${Math.min(i, 6) * 75}ms`)),
		);
		items.forEach((n) => io.observe(n));
		return () => io.disconnect();
	}, []);

	return (
		<div className="kl" ref={root}>
			<Hero />
			<main>
				<HowItWorks />
				<Features />
				<Board />
				<Paper />
				<Stack />
				<Cta />
			</main>
			<Footer />
		</div>
	);
}
