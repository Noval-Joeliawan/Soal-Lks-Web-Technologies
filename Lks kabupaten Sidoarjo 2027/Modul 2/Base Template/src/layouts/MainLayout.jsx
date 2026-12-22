import Navbar from "../components/Navbar";

export default function MainLayout({ children, activeMenu, routing = false }) {
  return (
    <div className="app-shell">
      <Navbar activeMenu={activeMenu} routing={routing} />
      <main className="container">{children}</main>
    </div>
  );
}
