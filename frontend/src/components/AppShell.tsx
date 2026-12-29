import { Link, NavLink, Outlet } from "react-router-dom";

export default function AppShell() {
  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="logo">NW</span>
            <div>
              Northwind Logistics
              <small>Operations Portal</small>
            </div>
          </Link>
          <nav className="nav" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              Dashboard
            </NavLink>
            <NavLink to="/carriers" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              Carriers
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              About
            </NavLink>
          </nav>
          <span className="demo">Demo environment</span>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
