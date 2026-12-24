import { useState } from "react";
import { Outlet } from "react-router";

import { DashboardSidebar } from "../components/ui/shared/sidebar/DashboardSidebar";
import { DashboardNavbar } from "../components/ui/shared/navbar/DashboardNavbar";

const DashboardLayout = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50/30">
      <div className="flex min-h-screen">
        <DashboardSidebar
          isMobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />
        <main className="min-w-0 flex-1">
          <DashboardNavbar onToggleSidebar={() => setMobileNavOpen(true)} />
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
