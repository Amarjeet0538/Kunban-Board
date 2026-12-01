import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { createTask, updateTask } from "../api/tasks.api";

// One form for both creating (no `task`) and editing (with `task`).
function TaskFormPopup({ task, users, onClose, onSaved }) {
	const isEdit = Boolean(task);
	const [error, setError] = useState("");
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm({
		defaultValues: {
			title: task?.title ?? "",
			description: task?.description ?? "",
			important: task?.important ?? false,
			status: task?.status ?? "todo",
			assignedTo: task?.assignedTo?.id ?? "",
		},
	});

	useEffect(() => {
		const handleEsc = (e) => {
			if (e.key === "Escape") onClose();
		};
		document.addEventListener("keydown", handleEsc);
		return () => document.removeEventListener("keydown", handleEsc);
	}, [onClose]);

	const onSubmit = async (data) => {
		setError("");
		try {
			if (isEdit) {
				await updateTask(task.id, data);
			} else {
				await createTask(data);
			}
			await onSaved();
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<div className="bg-white w-250 h-150 rounded-md border border-gray-200 shadow-sm px-12 py-15 relative">
			<button
				type="button"
				aria-label="Close"
				className="absolute top-5 right-5 cursor-pointer hover:text-red-500"
				onClick={onClose}
			>
				<X size={30} />
			</button>
			<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 h-full">
				<p className="text-sm uppercase tracking-wide text-gray-500">
					{isEdit ? "Edit task" : "New task"}
				</p>
				<input
					type="text"
					{...register("title", { required: "Title is required" })}
					placeholder="Title"
					autoFocus
					className="text-5xl p-2 border-none rounded-sm focus:outline-none"
				/>
				{errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
				<textarea
					{...register("description")}
					placeholder="Description"
					className="flex-1 resize-none text-xl p-2 rounded-sm border-2 focus:outline-none border-gray-300 align-top"
				/>
				<div className="flex justify-between">
					<label>
						<input type="checkbox" {...register("important")} className="scale-130" />
						<span className="text-lg pl-4">Important</span>
					</label>

					<select {...register("status")}>
						<option value="todo">To do</option>
						<option value="in_progress">In progress</option>
						<option value="in_review">In review</option>
						<option value="completed">Completed</option>
					</select>
				</div>
				<select
					{...register("assignedTo", { required: "Pick a user to assign" })}
					className="p-2 border rounded"
				>
					<option value="">Assign to...</option>
					{users.map((u) => (
						<option key={u.id} value={u.id}>
							{u.firstName} {u.lastName} ({u.role})
						</option>
					))}
				</select>
				{errors.assignedTo && (
					<p className="text-sm text-red-600">{errors.assignedTo.message}</p>
				)}
				{error && <p className="text-sm text-red-600">{error}</p>}

				<button
					type="submit"
					disabled={isSubmitting}
					className="w-full bg-violet-600 hover:bg-violet-800 disabled:opacity-60 text-white rounded-md py-2 cursor-pointer mt-3 text-lg"
				>
					{isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Add Task"}
				</button>
			</form>
		</div>
	);
}

export default TaskFormPopup;
