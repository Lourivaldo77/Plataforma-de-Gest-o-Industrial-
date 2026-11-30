import { Outlet } from "react-router-dom";
import Sidebar from "../../shared/components/Sidebar/Sidebar";
import Navbar from "../../shared/components/Navbar/Navbar";

export default function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-area">
        <Navbar />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
