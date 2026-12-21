import { PageHeader } from "@/components/ui/shared/PageHeader";
import { AddBrandButton } from "./features/addBrand/AddBrandButton";

export const BrandsPage = () => {
  return (
    <>
      {" "}
      <section className="flex justify-between items-center">
        <PageHeader
          title="Brands"
          description="Stores selling on Tal2a. Approve new stores, set commission, watch quality and pay them."
        />
        <AddBrandButton />
      </section>
    </>
  );
};
