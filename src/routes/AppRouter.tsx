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
import { OrderDetailsPage } from "@/pages/orders/OrderDetailsPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { UserDetailsPage } from "@/pages/users/UserDetailsPage";
import { BrandStatsPage } from "@/pages/brands/BrandStatsPage";
import ProductsDetailsPage from "@/pages/products/ProductsDetailsPage";
import { AIAssistantPage } from "@/pages/ai-assistant/AIAssistantPage";
import { ReviewsPage } from "@/pages/reviews/ReviewsPage";
import { ReviewDetailsPage } from "@/pages/reviews/ReviewDetailsPage";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* public routes */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        {/* protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

            {/* Start Users Routes */}
            <Route path={ROUTES.USERS} element={<UsersPage />} />
            <Route path={ROUTES.USERS + "/:id"} element={<UserDetailsPage />} />
            {/* End Users Routes */}

            {/*Start Brands Routes */}
            <Route path={ROUTES.BRANDS} element={<BrandsPage />} />
            <Route
              path={ROUTES.BRANDS + "/:brandId/:brandName/stats"}
              element={<BrandStatsPage />}
            />
            {/* End Brands Routes */}

            {/* Start Products Routes */}
            <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
            <Route
              path={ROUTES.PRODUCTS + "/:id"}
              element={<ProductsDetailsPage />}
            />
            {/* End Products Routes */}

            {/* Start Orders Routes */}
            {/* Orders Routes */}
            <Route path={ROUTES.ORDERS} element={<OrdersPage />} />
            <Route
              path={ROUTES.ORDERS + "/:id"}
              element={<OrderDetailsPage />}
            />
            {/* Orders Routes */}
            {/* End Products Routes */}

            {/* Start Drivers Routes */}
            <Route path={ROUTES.DRIVERS} element={<DriversPage />} />
            <Route
              path={ROUTES.DRIVERS + "/:id"}
              element={<DriverDetailsPage />}
            />
            {/* End Drivers Routes */}
            <Route path={ROUTES.AI_ASSISTANT} element={<AIAssistantPage />} />
            <Route path={ROUTES.REVIEWS} element={<ReviewsPage />} />
            <Route
              path={ROUTES.REVIEWS + "/:id"}
              element={<ReviewDetailsPage />}
            />
          </Route>
        </Route>

        {/* Handles any non existing route */}
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </BrowserRouter>
  );
};
