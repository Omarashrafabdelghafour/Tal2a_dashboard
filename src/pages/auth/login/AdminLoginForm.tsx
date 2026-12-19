import { useNavigate, useSearchParams } from "react-router";

import { useLogin } from "./useLogin";
import { LoginForm } from "@/components/login-form";
import type { LoginFormValues } from "./schema";

export const AdminLoginForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { mutate, isPending } = useLogin();

  const handleSubmit = (values: LoginFormValues) => {
    mutate(values, {
      onSuccess: () => {
        const redirectTo = searchParams.get("next");

        // Prevent redirecting to external URLs
        const safeRedirect =
          redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
            ? redirectTo
            : "/";

        navigate(safeRedirect, { replace: true });
      },
    });
  };

  return <LoginForm onSubmit={handleSubmit} isPending={isPending} />;
};
