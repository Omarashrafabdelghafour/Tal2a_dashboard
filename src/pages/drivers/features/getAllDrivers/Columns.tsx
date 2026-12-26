import { DriverStatusBadge } from "../DriverStatusBadge";
import type { Driver } from "../types";

export type Column = {
  id: string;
  header: string;
  cell: (driver: Driver) => React.ReactNode;
};

export const columns: Column[] = [
  {
    id: "name",
    header: "Name",
    cell: (driver) => (
      <span className="whitespace-nowrap font-medium text-gray-900">
        {driver.name}
      </span>
    ),
  },
  {
    id: "email",
    header: "Email",
    cell: (driver) => (
      <span className="whitespace-nowrap text-gray-600">{driver.email}</span>
    ),
  },
  {
    id: "phone",
    header: "Phone",
    cell: (driver) => (
      <span className="whitespace-nowrap text-gray-900">{driver.phone}</span>
    ),
  },
  {
    id: "vehicle_number",
    header: "Vehicle Number",
    cell: (driver) => (
      <span className="whitespace-nowrap font-medium text-gray-900">
        {driver.vehicle_number}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (driver) => <DriverStatusBadge status={driver.status} />,
  },
  {
    id: "blocked",
    header: "Account Status",
    cell: (driver) => (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
          driver.blocked
            ? "bg-red-100 text-red-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {driver.blocked ? "Blocked" : "Active"}
      </span>
    ),
  },
];
