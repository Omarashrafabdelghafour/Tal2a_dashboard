import { PageHeader } from "@/components/ui/shared/PageHeader";
import { ProductsTableSection } from "./getAllProducts/ProductsTableSection";

export const ProductsPage = () => {
  return (
    <section>
      <PageHeader
        title={"Products"}
        description={
          "Check photos, details and sizes before a product goes live."
        }
      />
      <ProductsTableSection />
    </section>
  );
};
