import { Outlet } from "react-router";

import { DashboardSidebar } from "../components/ui/shared/sidebar/DashboardSidebar";
import { DashboardNavbar } from "../components/ui/shared/navbar/DashboardNavbar";

const DashboardLayout = () => {
  return (
    <div className=" min-h-screen">
      <div className="flex min-h-screen">
      <DashboardSidebar />
        <main className="min-w-0 flex-1 ">
          <DashboardNavbar />
          <div className="p-8">
          <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
