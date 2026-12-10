import { useEffect, useState } from "react";
import api from "../apiClient";
import { Link, useOutletContext, useSearchParams } from "react-router";
import createSocket from "../socket";
import TaskForm from "./TaskForm";

const API_URL = "/api/tasks";
const WORKSPACE_API = "/api/workSpace";

const statusFilters = [
  { label: "All", value: "all" },
  { label: "To do", value: "todo" },
  { label: "Doing", value: "Inprogress" },
  { label: "Done", value: "done" },
];

const normalizeStatus = (status) =>
  status === "in-progress" ? "Inprogress" : status ?? "todo";

const Tasks = () => {
  const { searchQuery = "" } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const workspaceId = searchParams.get("workspaceId") || "";
  const [tasks, setTasks] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getTaskId = (task) => task?._id ?? task?.id;

  useEffect(() => {
    api
      .get(WORKSPACE_API)
      .then(({ data }) => setWorkspaces(data))
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to load your workspaces."
        )
      );
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get(
        workspaceId
          ? `${WORKSPACE_API}/${workspaceId}/tasks`
          : API_URL
      )
      .then(({ data }) => {
        if (!active) return;
        setTasks(data);
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError.response?.data?.message ??
            "Unable to load tasks. Check that the API server is running."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) return undefined;

    const socket = createSocket();
    const refreshTasks = () =>
      api
        .get(`${WORKSPACE_API}/${workspaceId}/tasks`)
        .then(({ data }) => setTasks(data))
        .catch((requestError) =>
          setError(
            requestError.response?.data?.message ??
              "Unable to refresh workspace tasks."
          )
        );

    socket.on("connect", () => {
      socket.emit("join-workspace", workspaceId, (result) => {
        if (result?.error) setError(result.error);
      });
    });
    socket.on("workspace:task-created", refreshTasks);
    socket.on("workspace:task-updated", refreshTasks);
    socket.on("workspace:task-deleted", refreshTasks);
    socket.on("connect_error", (socketError) =>
      setError(socketError.message || "Unable to connect to live updates.")
    );
    socket.connect();

    return () => {
      socket.emit("leave-workspace", workspaceId);
      socket.disconnect();
    };
  }, [workspaceId]);

  const closeForm = () => {
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const handleSave = (formData) => {
    setError("");

    if (editingTask) {
      return api
        .put(
          `${API_URL}/${getTaskId(editingTask)}`,
          formData
        )
        .then(({ data }) => {
          const savedTask = data.task;
          if (!savedTask) {
            setError("The server returned an invalid task response.");
            return;
          }
          setTasks((currentTasks) =>
            currentTasks.map((task) =>
              getTaskId(task) === getTaskId(savedTask) ? savedTask : task
            )
          );
          closeForm();
        })
        .catch((requestError) => {
          setError(
            requestError.response?.data?.message ?? "Unable to save the task."
          );
        });
    }

    return api
      .post(
        workspaceId
          ? `${WORKSPACE_API}/${workspaceId}/tasks`
          : API_URL,
        formData
      )
      .then(({ data }) => {
        const savedTask = data;
        if (!savedTask) {
          setError("The server returned an invalid task response.");
          return;
        }
        setTasks((currentTasks) => [savedTask, ...currentTasks]);
        closeForm();
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ?? "Unable to save the task."
        );
      });
  };

  const handleDelete = (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    setError("");

    return api
      .delete(`${API_URL}/${getTaskId(task)}`)
      .then(() => {
        setTasks((currentTasks) =>
          currentTasks.filter(
            (currentTask) => getTaskId(currentTask) !== getTaskId(task)
          )
        );

        if (editingTask && getTaskId(editingTask) === getTaskId(task)) {
          closeForm();
        }
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ?? "Unable to delete the task."
        );
      });
  };

  const visibleTasks = tasks.filter((task) => {
    const matchesStatus =
      activeFilter === "all" || normalizeStatus(task.status) === activeFilter;
    const searchableText = [
      task.title,
      task.description,
      task.owner,
      task.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return matchesStatus && searchableText.includes(searchQuery.toLowerCase());
  });

  const getStatusClass = (status) => {
    if (normalizeStatus(status) === "done") return "bg-emerald-600";
    if (normalizeStatus(status) === "Inprogress") return "bg-amber-600";
    return "bg-slate-500";
  };

  const getStatusLabel = (status) => {
    if (normalizeStatus(status) === "done") return "Done";
    if (normalizeStatus(status) === "Inprogress") return "Doing";
    return "To do";
  };

  return (
    <main>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {workspaceId ? "Shared workspace" : "Personal and shared"}
          </p>
          <h1 className="text-2xl font-semibold text-[#203b5e]">
            {workspaceId
              ? workspaces.find((workspace) => workspace._id === workspaceId)
                  ?.workspaceName ?? "Workspace tasks"
              : "Tasks"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and track tasks across your workspaces.
          </p>
        </div>

        {!isFormOpen && (
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
            className="rounded-md bg-[#203b5e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315a89] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315a89]"
          >
            + New task
          </button>
        )}
      </header>

      <label className="mb-5 flex max-w-md flex-col gap-1.5 text-xs font-medium text-slate-600">
        Create tasks in
        <select
          aria-label="Task workspace"
          value={workspaceId}
          onChange={(event) => {
            const nextId = event.target.value;
            setLoading(true);
            setSearchParams(nextId ? { workspaceId: nextId } : {});
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#315a89] focus:ring-2 focus:ring-blue-100"
        >
          <option value="">Personal tasks</option>
          {workspaces.map((workspace) => (
            <option key={workspace._id} value={workspace._id}>
              {workspace.workspaceName}
            </option>
          ))}
        </select>
      </label>

      <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter tasks">
        {statusFilters.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={activeFilter === value}
            onClick={() => setActiveFilter(value)}
            className={`min-w-20 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === value
                ? "border-[#203b5e] bg-[#203b5e] text-white"
                : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {isFormOpen && (
        <TaskForm
          key={getTaskId(editingTask) ?? "new"}
          task={editingTask}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {loading ? (
        <p className="rounded-md border border-slate-200 p-6 text-sm text-slate-600">
          Loading tasks...
        </p>
      ) : visibleTasks.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTasks.map((task) => (
            <article
              key={getTaskId(task)}
              className="flex min-h-44 flex-col rounded-lg border border-slate-300 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                  <Link
                    className="hover:text-[#315a89] hover:underline"
                    to={`/tasks/${getTaskId(task)}`}
                  >
                    {task.title}
                  </Link>
                </h2>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white ${getStatusClass(task.status)}`}
                >
                  {getStatusLabel(task.status)}
                </span>
              </div>

              <p className="mb-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                {task.description || "No description provided."}
              </p>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="truncate text-xs text-slate-500">
                  {task.owner || "Unassigned"}
                </span>
                <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(task);
                    setIsFormOpen(true);
                  }}
                  className="rounded px-2 py-1 text-xs font-medium text-[#315a89] hover:bg-blue-50"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(task)}
                  className="rounded px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !error && (
          <div className="rounded-lg border border-dashed border-slate-300 px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              {tasks.length ? "No tasks match your filters." : "No tasks yet."}
            </p>
            {!tasks.length && (
              <p className="mt-1 text-xs text-slate-500">
                Create a task to get your workspace moving.
              </p>
            )}
          </div>
        )
      )}
    </main>
  );
};

export default Tasks;