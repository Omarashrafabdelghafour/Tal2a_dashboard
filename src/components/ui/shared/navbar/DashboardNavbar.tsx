import { NavbarSearch } from "./NavbarSearch";

type DashboardNavbarProps = {
  notificationCount?: number;
  onToggleSidebar?: () => void;
  onSearch?: (query: string) => void;
  onNotificationsClick?: () => void;
  onHelpClick?: () => void;
};

export function DashboardNavbar({
  onSearch,
}: DashboardNavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-6">
      <NavbarSearch onSearch={onSearch} />
      <div className="ml-auto flex items-center gap-2">
      </div>
    </header>
  );
}
