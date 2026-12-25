import { useState } from "react";

import { PageHeader } from "@/components/ui/shared/PageHeader";
import { AddDriverButton } from "./features/addDriver/addDriverButton";
import { DriversTableSection } from "./features/getAllDrivers/DriversTableSection";

export const DriversPage = () => {
  const [page, setPage] = useState(1);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Drivers"
          description="Approve new drivers, watch who is online, and manage documents, cash and payouts."
        />

        <AddDriverButton />
      </div>

      <DriversTableSection page={page} onPageChange={setPage} />
    </section>
  );
};
