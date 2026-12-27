import { PageHeader } from "@/components/ui/shared/PageHeader";
import { OrdersTableSection } from "./getAllorders/OrdersTableSection";

export const OrdersPage = () => {
  return (
    <section>
      <PageHeader
        title="Orders"
        description="Every order from checkout to doorstep. Step in when something is late, wrong or returned."
      />
      <OrdersTableSection />
    </section>
  );
};
