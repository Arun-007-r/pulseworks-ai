import { useState } from "react";
import { Outlet } from "react-router";
import Navbar from "../components/Navbar.jsx";

const AppLayout = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-white p-2 text-slate-800">
      <div className="min-h-[calc(100vh-1rem)] border border-slate-300">
        <header className="flex h-12 border-b border-slate-300">
          <div className="flex w-36 shrink-0 items-center px-4 font-serif text-xl font-bold tracking-tight text-[#203b5e] md:w-48 md:text-2xl">
            PulseWorks
          </div>
          <div className="flex min-w-0 flex-1 items-center px-4">
            <label className="w-full max-w-sm">
              <span className="sr-only">Search tasks and users</span>
              <input
                aria-label="Search tasks and users"
                className="h-8 w-full rounded border border-slate-300 px-3 text-xs outline-none placeholder:text-slate-400 focus:border-[#315a89] focus:ring-2 focus:ring-blue-100"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search"
                type="search"
                value={searchQuery}
              />
            </label>
          </div>
        </header>

        <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
          <Navbar />
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <Outlet context={{ searchQuery }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
