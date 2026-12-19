import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";

import { PageHeader } from "../../components/ui/shared/PageHeader";
import { StatisticsCard } from "@/components/ui/shared/StatisticsCard";
import { AddUserButton } from "./features/addUser/AddUserButton";
import { UsersTableSection } from "./features/getAllUsers/UsersTableSection";

const statisticsData = [
  { title: "Total Users", value: 1200, Currency: "EGP", description: "Total number of users", percentage: 5.2 },
  { title: "Active Users", value: 850, description: "Users active ", percentage: -2.1 },
  { title: "New Signups", value: 300, description: "Users signed up ", percentage: 10.5 },
  { title: "Active Users", value: 850, description: "Users active ", percentage: -2.1 },
  { title: "New Signups", value: 300, description: "Users signed up ", percentage: 10.5 },
];

export const UsersPage = () => {
  const [searchInput, setSearchInput] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [role, setRole] = useState("");
  const [blocked, setBlocked] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedSearch(searchInput.trim());
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSubmittedSearch("");
    setPage(1);
  };

  return (
    <main>
      <header className="flex justify-between items-center">
        <PageHeader
          title="Users"
          description="Everyone who shops on Tal2a. Review flagged accounts, ban or add users."
        />
        <AddUserButton />
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative w-full max-w-md"
        >
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by username or email..."
            aria-label="Search users"
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-24 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="cursor-pointer rounded p-1 text-gray-400 transition-colors hover:text-gray-700"
              >
                <X size={15} />
              </button>
            )}
            <kbd className="pointer-events-none rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[11px] text-gray-500">
              Enter
            </kbd>
          </div>
        </form>

        <select
          aria-label="Filter by role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="store_owner">Store owner</option>
          <option value="admin">Admin</option>
        </select>

        <select
          aria-label="Filter by status"
          value={blocked === undefined ? "" : String(blocked)}
          onChange={(e) => {
            const val = e.target.value;
            setBlocked(val === "" ? undefined : val === "true");
            setPage(1);
          }}
          className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
        >
          <option value="">All statuses</option>
          <option value="false">Active</option>
          <option value="true">Blocked</option>
        </select>
      </div>

      <section className="flex gap-3.5 mt-6">
        {statisticsData.map((stat, index) => (
          <StatisticsCard
            key={index}
            title={stat.title}
            value={stat.value}
            currency={stat.Currency}
            description={stat.description}
            percentage={stat.percentage}
          />
        ))}
      </section>

      <UsersTableSection
        search={submittedSearch}
        role={role}
        blocked={blocked}
        page={page}
        onPageChange={setPage}
      />
    </main>
  );
};
