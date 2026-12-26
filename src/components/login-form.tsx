import { useState } from "react";
import { cn } from "@/lib/utils";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { loginSchema, type LoginFormValues } from "@/pages/auth/login/schema";

type LoginFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  onSubmit: (values: LoginFormValues) => void;
  isPending?: boolean;
  isSuccess?: boolean;
};

export function LoginForm({
  onSubmit,
  isPending = false,
  isSuccess = false,
  className,
  ...props
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const isDisabled = isPending || isSuccess;

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 md:p-8"
          >
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">
                  Login to your account
                </p>
              </div>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="m@example.com"
                  aria-invalid={!!errors.email}
                  disabled={isDisabled}
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </Field>

              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    aria-invalid={!!errors.password}
                    disabled={isDisabled}
                    className="pr-10"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={isDisabled}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <FieldError errors={[errors.password]} />
              </Field>

              <Field>
                <Button type="submit" disabled={isDisabled}>
                  {isPending && <Loader2 className="animate-spin" />}
                  {isSuccess && <CheckCircle2 className="animate-pulse" />}
                  {isSuccess
                    ? "Engine started!"
                    : isPending
                      ? "Logging in…"
                      : "Login"}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <div className="relative hidden overflow-hidden bg-muted md:flex md:items-center md:justify-center">
            {/* Road track that appears when the motorcycle starts running */}
            {isSuccess && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 mt-16 flex flex-col items-center">
                <div className="h-0.5 w-full bg-emerald-900/15" />
                <div className="mt-1.5 flex w-[140%] gap-4 overflow-hidden">
                  <div className="tal2a-road-scroll flex gap-4">
                    {Array.from({ length: 16 }).map((_, index) => (
                      <span
                        key={index}
                        className="h-1 w-8 rounded-full bg-emerald-800/25"
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Motorcycle wrapper that revs up and drives off on login success */}
            <div
              className={cn(
                "relative flex items-center justify-center",
                isSuccess && "tal2a-moto-runner",
              )}
            >
              {isSuccess && (
                <>
                  {/* Engine ignition radial glow */}
                  <div
                    aria-hidden="true"
                    className="tal2a-ignition-glow pointer-events-none absolute h-36 w-36 rounded-full bg-emerald-500/35 blur-xl"
                  />

                  {/* Headlight beam cone turning on in front of the motorcycle */}
                  <div
                    aria-hidden="true"
                    className="tal2a-headlight-beam pointer-events-none absolute left-[88%] top-1/2 h-24 w-44 -translate-y-1/2 bg-gradient-to-r from-amber-200/75 via-emerald-200/30 to-transparent blur-[2px]"
                    style={{
                      clipPath: "polygon(0 38%, 100% 0, 100% 100%, 0 62%)",
                    }}
                  />

                  {/* Exhaust smoke puffs */}
                  <span
                    aria-hidden="true"
                    className="tal2a-exhaust-puff pointer-events-none absolute -left-3 top-[58%] h-4 w-4 rounded-full bg-emerald-900/25 blur-[1px]"
                  />
                  <span
                    aria-hidden="true"
                    className="tal2a-exhaust-puff pointer-events-none absolute -left-5 top-[52%] h-3.5 w-3.5 rounded-full bg-emerald-700/20 blur-[1px]"
                    style={{ animationDelay: "160ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="tal2a-exhaust-puff pointer-events-none absolute -left-2 top-[64%] h-3 w-3 rounded-full bg-white/70 blur-[1px]"
                    style={{ animationDelay: "320ms" }}
                  />

                  {/* Horizontal speed streaks */}
                  <span
                    aria-hidden="true"
                    className="tal2a-speed-streak pointer-events-none absolute -left-10 top-[35%] h-0.5 w-12 rounded-full bg-emerald-700/45"
                    style={{ animationDelay: "350ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="tal2a-speed-streak pointer-events-none absolute -left-14 top-1/2 h-0.5 w-16 rounded-full bg-emerald-800/55"
                    style={{ animationDelay: "420ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="tal2a-speed-streak pointer-events-none absolute -left-8 top-[68%] h-0.5 w-10 rounded-full bg-emerald-600/40"
                    style={{ animationDelay: "490ms" }}
                  />
                </>
              )}

              <img
                src={`${import.meta.env.BASE_URL}tal2a_icon.png`}
                alt="tal2a logo"
                className={cn(
                  "relative z-10 h-30 w-30 rounded-[22px] transition-transform duration-300",
                  isPending && !isSuccess && "scale-105 animate-pulse",
                )}
              />
            </div>

            {isSuccess && (
              <div className="tal2a-fade-up pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
                Starting engine… On the way!
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
