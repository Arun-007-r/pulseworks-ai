import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "./apiClient";
import createSocket from "./socket";

const WORKSPACE_API = "/api/workSpace";

const App = () => {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [members, setMembers] = useState([]);
  const [workspaceName, setWorkspaceName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedWorkspace = workspaces.find(
    (workspace) => workspace._id === selectedWorkspaceId
  );

  useEffect(() => {
    api
      .get(WORKSPACE_API)
      .then(({ data }) => {
        setWorkspaces(data);
        if (data.length) setSelectedWorkspaceId(data[0]._id);
      })
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to load your workspaces."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedWorkspaceId) {
      return undefined;
    }

    let active = true;
    api
      .get(`${WORKSPACE_API}/${selectedWorkspaceId}/members`)
      .then(({ data }) => {
        if (active) setMembers(data);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ??
              "Unable to load workspace members."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [selectedWorkspaceId]);

  useEffect(() => {
    if (!selectedWorkspaceId) return undefined;

    const socket = createSocket();
    socket.on("connect", () => {
      setIsLive(true);
      socket.emit("join-workspace", selectedWorkspaceId, (result) => {
        if (result?.error) setError(result.error);
      });
    });
    socket.on("disconnect", () => setIsLive(false));
    socket.on("connect_error", (socketError) => {
      setIsLive(false);
      setError(socketError.message || "Unable to connect to live updates.");
    });
    socket.on("workspace:member-added", (member) => {
      setMembers((current) =>
        current.some((existing) => existing.id === member.id)
          ? current
          : [...current, member]
      );
      setNotice(`${member.name} joined the workspace.`);
    });
    socket.on("workspace:task-created", (task) => {
      setNotice(`New shared task: ${task.title}`);
    });
    socket.connect();

    return () => {
      socket.emit("leave-workspace", selectedWorkspaceId);
      socket.disconnect();
      setIsLive(false);
    };
  }, [selectedWorkspaceId]);

  const createWorkspace = (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsCreating(true);

    api
      .post(`${WORKSPACE_API}/add`, { name: workspaceName })
      .then(({ data }) => {
        setWorkspaces((current) => [...current, data]);
        setSelectedWorkspaceId(data._id);
        setWorkspaceName("");
      })
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to create the workspace."
        )
      )
      .finally(() => setIsCreating(false));
  };

  const addMember = (event) => {
    event.preventDefault();
    if (!selectedWorkspaceId) return;
    setError("");
    setNotice("");
    setIsAddingMember(true);

    api
      .post(`${WORKSPACE_API}/addUser/${selectedWorkspaceId}`, {
        email: memberEmail,
      })
      .then(({ data }) => {
        setMembers((current) =>
          current.some((member) => member.id === data.id)
            ? current
            : [...current, data]
        );
        setMemberEmail("");
        setNotice(`${data.name} was added to the workspace.`);
      })
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to add this workspace member."
        )
      )
      .finally(() => setIsAddingMember(false));
  };

  return (
    <main className="mx-auto max-w-6xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#203b5e]">Workspaces</h1>
          <p className="mt-1 text-sm text-slate-500">
            Share tasks with the people in each workspace.
          </p>
        </div>
        {selectedWorkspace && (
          <Link
            to={`/tasks?workspaceId=${selectedWorkspace._id}`}
            className="rounded-md bg-[#203b5e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#315a89]"
          >
            View workspace tasks
          </Link>
        )}
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[370px_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">
            Your workspaces
          </h2>
          {loading ? (
            <p className="py-3 text-sm text-slate-500">Loading workspaces...</p>
          ) : workspaces.length ? (
            <div className="mb-5 space-y-2">
              {workspaces.map((workspace) => (
                <button
                  key={workspace._id}
                  type="button"
                  onClick={() => {
                    setSelectedWorkspaceId(workspace._id);
                    setError("");
                    setNotice("");
                  }}
                  aria-pressed={workspace._id === selectedWorkspaceId}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                    workspace._id === selectedWorkspaceId
                      ? "border-[#526783] bg-[#e6edf6]"
                      : "border-transparent bg-white hover:border-slate-300"
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-700">
                    {workspace.workspaceName}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {workspace.role}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mb-5 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
              No workspaces yet. Create one to start sharing tasks.
            </p>
          )}

          <div className="border-t border-slate-200 pt-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">
              Create a workspace
            </h2>
            <form onSubmit={createWorkspace} className="space-y-3">
              <input
                aria-label="Workspace name"
                required
                minLength={3}
                maxLength={120}
                value={workspaceName}
                onChange={(event) => setWorkspaceName(event.target.value)}
                placeholder="Workspace name"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#315a89] focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                disabled={isCreating}
                className="w-full rounded-md bg-[#203b5e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#315a89] disabled:opacity-60"
              >
                {isCreating ? "Creating..." : "Create workspace"}
              </button>
            </form>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          {selectedWorkspace ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">
                    {selectedWorkspace.workspaceName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {members.length} {members.length === 1 ? "member" : "members"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    isLive
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-current" />
                  {isLive ? "Live updates on" : "Connecting..."}
                </span>
              </div>

              <h3 className="mb-3 mt-7 text-sm font-semibold text-slate-700">
                Members
              </h3>
              {members.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 p-3"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold text-[#315a89]">
                        {member.name?.[0]?.toUpperCase() ?? "U"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-700">
                          {member.name}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {member.email}
                        </span>
                      </span>
                      <span className="text-xs text-slate-500">{member.role}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No members found.</p>
              )}

              {selectedWorkspace.role === "Admin" && (
                <form
                  onSubmit={addMember}
                  className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row"
                >
                  <input
                    aria-label="Member email"
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    placeholder="Invite by email address"
                    className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#315a89] focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="submit"
                    disabled={isAddingMember}
                    className="rounded-md border border-[#203b5e] px-4 py-2.5 text-sm font-semibold text-[#203b5e] hover:bg-slate-50 disabled:opacity-60"
                  >
                    {isAddingMember ? "Adding..." : "Add member"}
                  </button>
                </form>
              )}

              <Link
                to={`/tasks?workspaceId=${selectedWorkspace._id}`}
                className="mt-6 inline-flex rounded-md border border-slate-500 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Open shared tasks
              </Link>
            </>
          ) : (
            <div className="py-12 text-center">
              <h2 className="text-lg font-semibold text-slate-700">
                Select a workspace
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Create a workspace or choose one from your list.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default App;
