import {
  House,
  Users,
  SteeringWheel,
  Building,
  Box,
  Handbag,
} from "lucide-react";

export const navigationLinks = [
  {
    items: [{ title: "Dashboard", url: "/", icon: House }],
  },
  {
    title: "People",
    items: [
      { title: "Users", url: "/users", icon: Users },
      { title: "Drivers", url: "/drivers", icon: SteeringWheel },
      { title: "Vendors", url: "/vendors", icon: Building },
    ],
  },
  {
    title: "Commerce",
    items: [
      { title: "Products", url: "/products", icon: Box },
      { title: "Orders", url: "/orders", icon: Handbag },
    ],
  },
];
