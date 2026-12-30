import {
  House,
  Users,
  SteeringWheel,
  Building,
  Box,
  Handbag,
  Star,
  Sparkles,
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
      { title: "Brands", url: "/brands", icon: Building },
    ],
  },
  {
    title: "Commerce",
    items: [
      { title: "Products", url: "/products", icon: Box },
      { title: "Orders", url: "/orders", icon: Handbag },
      { title: "Reviews", url: "/reviews", icon: Star },
    ],
  },
  {
    title: "Assistant",
    items: [{ title: "AI Assistant", url: "/ai-assistant", icon: Sparkles }],
  },
];
