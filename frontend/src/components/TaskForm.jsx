import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Enter a task title."),
  description: z.string(),
  status: z.enum(["todo", "Inprogress", "done"]),
  owner: z.string().trim().min(1, "Enter an owner."),
});

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status:
        task?.status === "in-progress" ? "Inprogress" : task?.status ?? "todo",
      owner: task?.owner ?? "",
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5"
    >
      <h2 className="mb-4 text-lg font-semibold text-[#203b5e]">
        {task ? "Edit task" : "Add a task"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Title
          <input
            {...register("title")}
            aria-invalid={Boolean(errors.title)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {errors.title && (
            <span role="alert" className="mt-1 block text-sm text-red-700">
              {errors.title.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Owner
          <input
            {...register("owner")}
            aria-invalid={Boolean(errors.owner)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {errors.owner && (
            <span role="alert" className="mt-1 block text-sm text-red-700">
              {errors.owner.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Status
          <select
            {...register("status")}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="todo">To do</option>
            <option value="Inprogress">Doing</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Description
          <textarea
            {...register("description")}
            rows={3}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </label>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-[#203b5e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#315a89] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : task ? "Save changes" : "Add task"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default TaskForm