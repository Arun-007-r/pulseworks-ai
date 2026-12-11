import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useOutletContext } from "react-router";
import UserForm from "./UserForm";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/user`;

const User = () => {
  const { searchQuery = "" } = useOutletContext();
  const [users, setUsers] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(API_URL)
      .then(({ data }) => setUsers(data))
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ??
            "Unable to load users. Check that the API server is running."
        );
      })
      .then(() => setLoading(false));
  }, []);

  const closeForm = () => {
    setEditingUser(null);
    setIsFormOpen(false);
  };

  const handleSave = (formData) => {
    setError("");

    if (editingUser) {
      return axios
        .put(`${API_URL}/${editingUser.id}`, formData)
        .then(({ data }) => {
          const updatedUser = data.Updateduser;

          setUsers((currentUsers) =>
            currentUsers.map((user) =>
              user.id === updatedUser.id ? updatedUser : user
            )
          );

          closeForm();
        })
        .catch((requestError) => {
          setError(
            requestError.response?.data?.message ?? "Unable to save the user."
          );
        });
    }

    return axios
      .post(API_URL, formData)
      .then(({ data }) => {
        setUsers(data);
        closeForm();
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ?? "Unable to save the user."
        );
      });
  };

  const handleDelete = (user) => {
    if (!window.confirm(`Delete "${user.username}"?`)) return;

    setError("");

    return axios
      .delete(`${API_URL}/${user.id}`)
      .then(({ data }) => {
        setUsers(data.users);

        if (editingUser?.id === user.id) {
          closeForm();
        }
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ?? "Unable to delete the user."
        );
      });
  };

  const visibleUsers = users.filter((user) =>
    [user.username, user.email, user.phonenumber]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <main>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>
          <h1 className="text-2xl font-semibold text-[#203b5e]">Users</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage the people in your workspace.
          </p>
        </div>

        {!isFormOpen && (
          <button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setIsFormOpen(true);
            }}
            className="rounded-md bg-[#203b5e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315a89] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315a89]"
          >
            + New user
          </button>
        )}
      </header>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {isFormOpen && (
        <UserForm
          key={editingUser?.id ?? "new"}
          user={editingUser}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {loading ? (
        <p className="rounded-md border border-slate-200 p-6 text-sm text-slate-600">
          Loading users...
        </p>
      ) : visibleUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleUsers.map((user) => (
            <article
              key={user.id}
              className="flex min-h-44 flex-col rounded-lg border border-slate-300 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-[#315a89]">
                  {user.username?.slice(0, 1).toUpperCase() ?? "U"}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-slate-800">
                    <Link
                      className="hover:text-[#315a89] hover:underline"
                      to={`/user/${user.id}`}
                    >
                      {user.username}
                    </Link>
                  </h2>
                  <p className="truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                Phone{" "}
                <span className="font-medium text-slate-700">
                  {user.phonenumber}
                </span>
              </p>

              <div className="mt-auto flex justify-end gap-1 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(user);
                    setIsFormOpen(true);
                  }}
                  className="rounded px-2 py-1 text-xs font-medium text-[#315a89] hover:bg-blue-50"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(user)}
                  className="rounded px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !error && (
          <div className="rounded-lg border border-dashed border-slate-300 px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              {users.length ? "No users match your search." : "No users yet."}
            </p>
          </div>
        )
      )}
    </main>
  );
};

export default User;