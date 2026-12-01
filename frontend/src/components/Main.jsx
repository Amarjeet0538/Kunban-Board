import { useCallback, useEffect, useState } from "react";
import TasksContainer from "./TasksContainer";
import TaskFormPopup from "./TaskFormPopup";
import Hero from "./Hero";
import { fetchTasks, updateTask, deleteTask } from "../api/tasks.api";
import { fetchUsers } from "../api/users.api";
import { getUser } from "../utils/auth";

const COLUMNS = [
	{ title: "TO DO", status: "todo", color: "blue" },
	{ title: "IN PROGRESS", status: "in_progress", color: "gray" },
	{ title: "IN REVIEW", status: "in_review", color: "red" },
	{ title: "COMPLETED", status: "completed", color: "lime" },
];

function Main() {
	const user = getUser();
	return user ? <Board user={user} /> : <Hero />;
}

function Board({ user }) {
	const isAdmin = user.role === "admin";
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [tasks, setTasks] = useState([]);
	const [users, setUsers] = useState([]);
	// null = closed, {} = creating, { task } = editing that task
	const [editor, setEditor] = useState(null);

	const reloadTasks = useCallback(async () => {
		setTasks(await fetchTasks());
	}, []);

	useEffect(() => {
		const loadAll = async () => {
			try {
				// Only admins assign tasks, so only they need the user list.
				const [allTasks, allUsers] = await Promise.all([
					fetchTasks(),
					isAdmin ? fetchUsers() : [],
				]);
				setTasks(allTasks);
				setUsers(allUsers);
			} catch (err) {
				setError(err.message);
			} finally {
				setLoading(false);
			}
		};
		loadAll();
	}, [isAdmin]);

	const handleDropTask = async (taskId, newStatus) => {
		const previous = tasks;
		const task = tasks.find((t) => t.id === taskId);
		if (!task || task.status === newStatus) return;

		// Move the card right away, then undo it if the server refuses.
		setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
		try {
			await updateTask(taskId, { status: newStatus });
		} catch (err) {
			setTasks(previous);
			alert(`Could not move task: ${err.message}`);
		}
	};

	const handleDelete = async (taskId) => {
		if (!confirm("Delete this task?")) return;
		try {
			await deleteTask(taskId);
			setTasks((prev) => prev.filter((t) => t.id !== taskId));
		} catch (err) {
			alert(`Could not delete task: ${err.message}`);
		}
	};

	if (loading) return <p className="px-4">Loading tasks...</p>;
	if (error) return <p className="px-4 text-red-500">{error}</p>;

	return (
		<div className="pb-4 flex gap-4 px-4 h-[calc(100vh-6rem)]">
			{COLUMNS.map((col) => (
				<TasksContainer
					key={col.status}
					{...col}
					tasks={tasks}
					isAdmin={isAdmin}
					onDropTask={handleDropTask}
					onDelete={handleDelete}
					onEdit={(task) => setEditor({ task })}
					onCreate={() => setEditor({})}
				/>
			))}

			{editor && (
				<div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-xs">
					<TaskFormPopup
						task={editor.task}
						users={users}
						onClose={() => setEditor(null)}
						onSaved={async () => {
							setEditor(null);
							await reloadTasks();
						}}
					/>
				</div>
			)}
		</div>
	);
}

export default Main;
