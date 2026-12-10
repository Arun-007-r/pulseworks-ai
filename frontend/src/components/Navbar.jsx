import { NavLink } from "react-router";

const links = [
  { to: "/", label: "Workspaces", end: true },
  { to: "/tasks", label: "Tasks" },
  { to: "/user", label: "Users" },
];

const Navbar = () => {
  return (
    <aside className="shrink-0 border-b border-slate-300 bg-slate-100 p-3 md:min-h-full md:w-48 md:border-b-0 md:border-r md:p-4">
      <nav
        aria-label="Main navigation"
        className="flex gap-2 md:flex-col md:gap-3"
      >
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-9 flex-1 items-center rounded px-3 text-sm font-medium transition-colors md:flex-none ${
                isActive
                  ? "bg-[#203b5e] text-white"
                  : "text-slate-700 hover:bg-white"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Navbar;