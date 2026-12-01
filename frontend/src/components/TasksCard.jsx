import { Pencil, User, X } from "lucide-react";
import VisualIndicator from "./VisualIndicator";

function TasksCard({ task, isAdmin, onDelete, onEdit }) {
	const handleDragStart = (e) => {
		e.dataTransfer.setData("draggedTaskId", task.id);
	};

	const assignee = task.assignedTo
		? `${task.assignedTo.firstName ?? ""} ${task.assignedTo.lastName ?? ""}`.trim()
		: "Unassigned";

	return (
		<>
			<div
				className="group bg-white border border-gray-200 rounded-md p-4 hover:shadow-md hover:border-gray-400 cursor-grab relative"
				draggable="true"
				onDragStart={handleDragStart}
			>
				{/* Only admins can edit or delete; the buttons appear on hover. */}
				{isAdmin && (
					<div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
						<button
							type="button"
							title="Edit task"
							aria-label="Edit task"
							className="hover:bg-violet-200 rounded-md cursor-pointer p-1"
							onClick={() => onEdit(task)}
						>
							<Pencil size={20} />
						</button>
						<button
							type="button"
							title="Delete task"
							aria-label="Delete task"
							className="hover:bg-red-300 rounded-md cursor-pointer p-1"
							onClick={() => onDelete(task.id)}
						>
							<X size={20} />
						</button>
					</div>
				)}

				<h2 className="text-xl text-wrap pr-16">{task.title}</h2>

				{task.important && (
					<div className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium inline-block">
						#Important
					</div>
				)}

				{task.description && (
					<p className="text-sm text-gray-600 pt-2 line-clamp-2">{task.description}</p>
				)}

				<p className="text-sm pt-2">
					Start: {new Date(task.startTime).toLocaleString()}
				</p>

				<div className="flex pt-2 items-center">
					<User className="border border-gray-300 rounded-full p-1 bg-gray-100" />
					<span className="pl-2">{assignee}</span>
				</div>
			</div>
			<VisualIndicator />
		</>
	);
}
export default TasksCard;
