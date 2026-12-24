import { LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuthStore } from "@/pages/auth/authStore";
import { ROUTES } from "@/routes/routePaths";
import { navigationLinks } from "./navigation";
import UserContainer from "../UserContainer";

type DashboardSidebarProps = {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  const handleLogout = () => {
    clearSession();
    queryClient.clear();
    onNavigate?.();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b-2 border-primary py-3 pl-4">
        <img
          className="h-11 w-11"
          src={`${import.meta.env.BASE_URL}tal2a_icon.png`}
          alt="Tal2a logo"
        />
        <h2 className="text-xl font-bold">TAL2A</h2>
      </div>

      <nav aria-label="Dashboard navigation" className="mt-6 flex-1 space-y-4 overflow-y-auto">
        {navigationLinks.map((group) => (
          <div key={group.items[0].title}>
            {group.title && (
              <h3 className="mb-1 pl-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {group.title}
              </h3>
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.url === "/"
                    ? pathname === "/"
                    : pathname.toLowerCase().startsWith(item.url.toLowerCase());

                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      navigate(item.url);
                      onNavigate?.();
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                      isActive
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-gray-700 hover:bg-secondary"
                    }`}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span className="text-[13px] leading-5">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto mb-2 flex flex-col gap-2 pt-4">
        <UserContainer name={user?.name} role={user?.role} />
        <Button
          type="button"
          onClick={handleLogout}
          className="w-full cursor-pointer bg-red-600 text-white hover:bg-red-700"
        >
          <LogOut className="size-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export function DashboardSidebar({
  isMobileOpen = false,
  onMobileClose,
}: DashboardSidebarProps) {
  return (
    <>
      {/* Desktop & large tablet persistent sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-gray-200 bg-white p-4 lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile & small tablet slide-over drawer */}
      <Sheet
        open={isMobileOpen}
        onOpenChange={(open) => {
          if (!open) onMobileClose?.();
        }}
      >
        <SheetContent side="left" className="w-72 p-4 lg:hidden">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SidebarContent onNavigate={onMobileClose} />
        </SheetContent>
      </Sheet>
    </>
  );
}
