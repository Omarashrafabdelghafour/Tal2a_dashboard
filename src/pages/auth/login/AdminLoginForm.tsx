import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { useLogin } from "./useLogin";
import { LoginForm } from "@/components/login-form";
import type { LoginFormValues } from "./schema";

const LOGIN_ANIMATION_DURATION_MS = 3000;

export const AdminLoginForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSuccess, setIsSuccess] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { mutate, isPending } = useLogin();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (values: LoginFormValues) => {
    if (isPending || isSuccess) return;

    mutate(values, {
      onSuccess: () => {
        const redirectTo = searchParams.get("next");

        // Prevent redirecting to external URLs
        const safeRedirect =
          redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
            ? redirectTo
            : "/";

        setIsSuccess(true);
        redirectTimerRef.current = setTimeout(() => {
          navigate(safeRedirect, { replace: true });
        }, LOGIN_ANIMATION_DURATION_MS);
      },
    });
  };

  return (
    <LoginForm
      onSubmit={handleSubmit}
      isPending={isPending}
      isSuccess={isSuccess}
    />
  );
};
