import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/user`;


const UserDetails = () => {
  const { id } = useParams();
  const [userResult, setUserResult] = useState({
    id: null,
    user: null,
    loading: true,
    error: "",
  });

  useEffect(() => {
    axios
      .get(`${API_URL}/${id}`)
      .then(({ data }) =>
        setUserResult({ id, user: data, loading: false, error: "" })
      )
      .catch((requestError) => {
        setUserResult({
          id,
          user: null,
          loading: false,
          error:
            requestError.response?.data?.message ?? "Unable to load this user.",
        });
      })
  }, [id]);

  const isCurrentResult = userResult.id === id;
  const user = isCurrentResult ? userResult.user : null;
  const loading = !isCurrentResult || userResult.loading;
  const error = isCurrentResult ? userResult.error : "";

  return (
    <main className="mx-auto max-w-3xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#315a89] hover:underline"
        to="/user"
      >
        <span aria-hidden="true">&larr;</span> Back to users
      </Link>

      {loading ? (
        <p className="rounded-lg border border-slate-200 p-6 text-sm text-slate-600">
          Loading user details...
        </p>
      ) : error ? (
        <p
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      ) : user ? (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            User details
          </p>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xl font-semibold text-[#315a89]">
              {user.username?.slice(0, 1).toUpperCase() ?? "U"}
            </div>
            <h1 className="break-words text-2xl font-semibold text-[#203b5e] sm:text-3xl">
              {user.username}
            </h1>
          </div>

          <dl className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Username
              </dt>
              <dd className="mt-2 break-words text-sm font-medium text-slate-800">
                {user.username}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                User ID
              </dt>
              <dd className="mt-2 break-all font-mono text-xs text-slate-600">
                {user.id ?? id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Email
              </dt>
              <dd className="mt-2 break-words text-sm text-slate-800">
                <a
                  className="text-[#315a89] hover:underline"
                  href={`mailto:${user.email}`}
                >
                  {user.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Phone number
              </dt>
              <dd className="mt-2 text-sm text-slate-800">
                <a
                  className="text-[#315a89] hover:underline"
                  href={`tel:${user.phonenumber}`}
                >
                  {user.phonenumber}
                </a>
              </dd>
            </div>
          </dl>
        </article>
      ) : null}
    </main>
  );
};

export default UserDetails;
