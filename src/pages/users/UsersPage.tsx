import { PageHeader } from "../../components/ui/shared/PageHeader";
import { StatisticsCard } from "@/components/ui/shared/StatisticsCard";
import { AddUserButton } from "./features/addUser/AddUserButton";
import { UsersTableSection } from "./features/getAllUsers/UsersTableSection";

const statisticsData = [
  { title: "Total Users", value: 1200, Currency:"EGP" ,description: "Total number of users", percentage: 5.2 },
  { title: "Active Users", value: 850, description: "Users active ", percentage: -2.1 },
  { title: "New Signups", value: 300, description: "Users signed up ", percentage: 10.5 },
  { title: "Active Users", value: 850, description: "Users active ", percentage: -2.1 },
  { title: "New Signups", value: 300, description: "Users signed up ", percentage: 10.5 },
];

export const UsersPage = () => {
  return (
    <main >
      <header className="flex justify-between items-center">
        <PageHeader title="Users" description="Everyone who shops on Tal2a. Review flagged accounts, ban or add users." />
          <AddUserButton />
      </header>
      <section className="flex gap-3.5 mt-6">
        {statisticsData.map((stat, index)=>(
          <StatisticsCard key={index} title={stat.title} value={stat.value} currency={stat.Currency} description={stat.description} percentage={stat.percentage} />
        ))}
      </section>
      <UsersTableSection />
    </main>
  );
};
