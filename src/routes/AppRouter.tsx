import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ROUTES } from "./routePaths";
import { LoginPage } from "../pages/auth/login/LoginPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { DriversPage } from "@/pages/drivers/DriversPage";
import { DriverDetailsPage } from "@/pages/drivers/DriverDetailsPage";
import { ProductsPage } from "@/pages/products/ProductsPage";
import { UsersPage } from "@/pages/users/UsersPage";
import { BrandsPage } from "@/pages/brands/BrandsPage";
import { OrdersPage } from "@/pages/orders/OrdersPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { UserDetailsPage } from "@/pages/users/UserDetailsPage";
import { BrandStatsPage } from "@/pages/brands/BrandStatsPage";
import ProductsDetailsPage from "@/pages/products/ProductsDetailsPage";
import { AIAssistantPage } from "@/pages/ai-assistant/AIAssistantPage";

export const AppRouter = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* public routes */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        {/* protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

            {/* Users Routes */}
            <Route path={ROUTES.USERS} element={<UsersPage />} />
            <Route path={ROUTES.USERS + "/:id"} element={<UserDetailsPage />} />
            {/* Users Routes */}

            {/* Brands Routes */}
            <Route path={ROUTES.BRANDS} element={<BrandsPage />} />
            <Route
              path={ROUTES.BRANDS + "/:brandId/:brandName/stats"}
              element={<BrandStatsPage />}
            />
            {/* Brands Routes */}

            {/* Products Routes */}
            <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
            <Route
              path={ROUTES.PRODUCTS + "/:id"}
              element={<ProductsDetailsPage />}
            />
            {/* Products Routes */}

            <Route path={ROUTES.ORDERS} element={<OrdersPage />} />
            {/* Drivers Routes */}
            <Route path={ROUTES.DRIVERS} element={<DriversPage />} />
            <Route
              path={ROUTES.DRIVERS + "/:id"}
              element={<DriverDetailsPage />}
            />
            {/* Drivers Routes */}
            <Route path={ROUTES.AI_ASSISTANT} element={<AIAssistantPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </BrowserRouter>
  );
};
