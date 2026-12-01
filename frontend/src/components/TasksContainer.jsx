import { Plus } from "lucide-react";
import { useState } from "react";
import TasksCard from "./TasksCard";

const bgColorMap = {
	blue: "bg-blue-100 border-blue-300",
	gray: "bg-gray-100 border-gray-300",
	red: "bg-red-100 border-red-300",
	lime: "bg-lime-100 border-lime-300",
};

function TasksContainer({
	title,
	status,
	color,
	tasks,
	isAdmin,
	onDropTask,
	onDelete,
	onEdit,
	onCreate,
}) {
	const [isOver, setIsOver] = useState(false);
	const KNOWN = ["todo", "in_progress", "in_review", "completed"];
	// Tasks with a missing or unknown status (saved by older code) show under TO DO.
	const columnTasks = tasks.filter(
		(task) => (KNOWN.includes(task.status) ? task.status : "todo") === status,
	);

	const handleDrop = (e) => {
		e.preventDefault();
		setIsOver(false);
		const taskId = e.dataTransfer.getData("draggedTaskId");
		if (taskId) onDropTask(taskId, status);
	};

	const allowDrop = (e) => {
		e.preventDefault();
		setIsOver(true);
	};

	return (
		<div
			className={`relative w-4/12 px-2 py-2 rounded-md border flex flex-col ${bgColorMap[color]} ${
				isOver ? "ring-2 ring-violet-400" : ""
			}`}
		>
			<h1 className="pb-3 text-lg font-semibold text-gray-700">
				{title} <span className="text-sm font-normal text-gray-500">({columnTasks.length})</span>
			</h1>
			<div
				className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col gap-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
				onDragOver={allowDrop}
				onDragLeave={() => setIsOver(false)}
				onDrop={handleDrop}
			>
				{columnTasks.length === 0 ? (
					<p className="text-sm text-gray-500 text-center">No tasks</p>
				) : (
					columnTasks.map((task) => (
						<TasksCard
							key={task.id}
							task={task}
							isAdmin={isAdmin}
							onDelete={onDelete}
							onEdit={onEdit}
						/>
					))
				)}

				{isAdmin && status === "todo" && (
					<button
						type="button"
						className="flex gap-2 items-center justify-center border rounded-md p-2 bg-white text-black border-gray-300 cursor-pointer hover:bg-gray-50"
						onClick={onCreate}
					>
						<Plus size={25} />
						Create
					</button>
				)}
			</div>
		</div>
	);
}

export default TasksContainer;
