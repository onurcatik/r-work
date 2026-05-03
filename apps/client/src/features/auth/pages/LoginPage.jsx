import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authApi } from "@/features/auth/api.js";
import { loginSchema } from "@/features/auth/schemas.js";
import { Alert, Button, Card, Input } from "@/shared/ui/index.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setSession);
  const pushToast = useUiStore((state) => state.pushToast);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (values) => {
    setFormError("");

    try {
      const session = await authApi.login(values);
      setSession(session);
      pushToast({
        title: "Welcome back",
        description: "Your secure workspace is ready.",
        tone: "success"
      });
      navigate(location.state?.from || "/app/dashboard");
    } catch (error) {
      setFormError(error.message);
    }
  };

  return (
    <div className="auth-shell">
      <Card className="auth-card">
        <p className="eyebrow">Secure Sign In</p>
        <h2>Access your marketplace workspace</h2>
        <p className="lead">
          Authentication state is isolated from server state and client UI state
          so session recovery remains predictable and secure.
        </p>
        <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
          <Input
            autoFocus
            error={errors.email?.message}
            label="Email"
            placeholder="name@company.com"
            {...register("email")}
          />
          <Input
            error={errors.password?.message}
            label="Password"
            placeholder="Minimum 8 characters"
            type="password"
            {...register("password")}
          />
          {formError ? (
            <Alert
              description={formError}
              title="Login failed"
              tone="danger"
            />
          ) : null}
          <div className="inline-actions">
            <Button disabled={!isDirty || isSubmitting} type="submit">
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
            <Link className="text-link" to="/auth/forgot-password">
              Forgot password?
            </Link>
          </div>
        </form>
        <p className="muted-line">
          New here? <Link to="/auth/register">Create your account</Link>
        </p>
      </Card>
    </div>
  );
}
