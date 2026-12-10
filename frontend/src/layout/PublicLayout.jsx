import { Outlet } from "react-router";
import "./PublicLayout.css";

const PublicLayout = () => (
  <main className="public-shell">
    <section className="public-content">
      <Outlet />
    </section>
  </main>
);

export default PublicLayout;
