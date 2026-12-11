import { useEffect, useState } from "react";
import apiClient from "../apiClient";
import { Link, useParams } from "react-router";
import TaskAttachments from "../components/attachments/TaskAttachments";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/tasks`;


const TaskDetails = () => {
  const { id } = useParams();
  const [taskResult, setTaskResult] = useState({
    id: null,
    task: null,
    loading: true,
    error: "",
  });
  const [isAiFormOpen, setIsAiFormOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReport, setAiReport] = useState("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    apiClient
      .get(`${API_URL}/${id}`)
      .then(({ data }) => {
        setIsAiFormOpen(false);
        setAiPrompt("");
        setAiReport("");
        setAiError("");
        setTaskResult({ id, task: data, loading: false, error: "" });
      })
      .catch((requestError) => {
        setTaskResult({
          id,
          task: null,
          loading: false,
          error:
            requestError.response?.data?.message ?? "Unable to load this task.",
        });
      })
  }, [id]);

  const isCurrentResult = taskResult.id === id;
  const task = isCurrentResult ? taskResult.task : null;
  const loading = !isCurrentResult || taskResult.loading;
  const error = isCurrentResult ? taskResult.error : "";
  const handleAttachmentsUploaded = (updatedTask) => {
    setTaskResult((currentResult) => ({
      ...currentResult,
      task: updatedTask,
    }));
  };
  const handleGenerateReport = async (event) => {
    event.preventDefault();
    setIsGeneratingReport(true);
    setAiError("");
    setAiReport("");

    try {
      const { data } = await apiClient.post(`/api/ai/analyse/${id}`, {
        prompt: aiPrompt,
      });
      setAiReport(data.result);
    } catch (requestError) {
      setAiError(
        requestError.response?.data?.message ??
          "Unable to generate an AI report. Please try again."
      );
    } finally {
      setIsGeneratingReport(false);
    }
  };
  const statusLabel =
    task?.status === "done"
      ? "Done"
      : task?.status === "Inprogress" || task?.status === "in-progress"
        ? "Doing"
        : "To do";

  return (
    <main className="mx-auto max-w-3xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#315a89] hover:underline"
        to="/tasks"
      >
        <span aria-hidden="true">&larr;</span> Back to tasks
      </Link>

      {loading ? (
        <p className="rounded-lg border border-slate-200 p-6 text-sm text-slate-600">
          Loading task details...
        </p>
      ) : error ? (
        <p
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      ) : task ? (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Task details
          </p>
          <h1 className="break-words text-2xl font-semibold text-[#203b5e] sm:text-3xl">
            {task.title}
          </h1>

          <section className="mt-6 border-b border-slate-100 pb-6">
            <button
              type="button"
              onClick={() => setIsAiFormOpen((isOpen) => !isOpen)}
              aria-expanded={isAiFormOpen}
              className="rounded-md bg-[#203b5e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315a89] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315a89]"
            >
              AI summarize
            </button>

            {isAiFormOpen && (
              <form className="mt-4 space-y-3" onSubmit={handleGenerateReport}>
                <label
                  className="block text-sm font-medium text-slate-700"
                  htmlFor="ai-prompt"
                >
                  What would you like the AI to focus on?
                </label>
                <textarea
                  id="ai-prompt"
                  className="min-h-24 w-full rounded-md border border-slate-300 p-3 text-sm text-slate-800 focus:border-[#315a89] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  value={aiPrompt}
                  onChange={(event) => setAiPrompt(event.target.value)}
                  placeholder="Enter a prompt, or leave this blank to analyze the task description."
                  disabled={isGeneratingReport}
                />
                <button
                  type="submit"
                  disabled={isGeneratingReport}
                  className="rounded-md bg-[#315a89] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#203b5e] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGeneratingReport ? "Generating report..." : "Generate report"}
                </button>
                {aiError && (
                  <p className="text-sm text-red-700" role="alert">
                    {aiError}
                  </p>
                )}
                {isGeneratingReport && (
                  <p className="text-sm text-slate-600" role="status">
                    The AI is analyzing this task...
                  </p>
                )}
                {aiReport && (
                  <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                    <h2 className="mb-2 text-sm font-semibold text-[#203b5e]">
                      AI report
                    </h2>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
                      {aiReport}
                    </p>
                  </div>
                )}
              </form>
            )}
          </section>

          <dl className="mt-7 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Description
              </dt>
              <dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
                {task.description || "No description provided."}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Status
              </dt>
              <dd className="mt-2 text-sm font-medium text-slate-800">
                {statusLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Owner
              </dt>
              <dd className="mt-2 text-sm font-medium text-slate-800">
                {task.owner || "Unassigned"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Task ID
              </dt>
              <dd className="mt-2 break-all font-mono text-xs text-slate-600">
                {task._id ?? task.id ?? id}
              </dd>
            </div>
            {task.createdAt && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Created
                </dt>
                <dd className="mt-2 text-sm text-slate-800">
                  {new Date(task.createdAt).toLocaleString()}
                </dd>
              </div>
            )}
            {task.updatedAt && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Last updated
                </dt>
                <dd className="mt-2 text-sm text-slate-800">
                  {new Date(task.updatedAt).toLocaleString()}
                </dd>
              </div>
            )}
          </dl>
          <TaskAttachments
            taskId={id}
            attachments={task.attachments}
            onUploaded={handleAttachmentsUploaded}
          />
        </article>
      ) : null}
    </main>
  );
};

export default TaskDetails;
