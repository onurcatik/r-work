import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "@/features/auth/api.js";
import { registerSchema } from "@/features/auth/schemas.js";
import { Alert, Button, Card, Input } from "@/shared/ui/index.js";
import { useUiStore } from "@/state/ui-store.js";

export default function RegisterPage() {
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: ""
    }
  });

  const onSubmit = async (values) => {
    setFormError("");

    try {
      const result = await authApi.register(values);
      pushToast({
        title: "Account created",
        description: "Verify your email to activate your workspace session.",
        tone: "success"
      });
      const params = new URLSearchParams({
        email: values.email
      });

      if (result.verificationToken) {
        params.set("token", result.verificationToken);
      }

      navigate(`/auth/verify-email?${params.toString()}`);
    } catch (error) {
      Object.entries(error.fieldErrors || {}).forEach(([fieldName, message]) => {
        if (fieldName in values) {
          setError(fieldName, {
            type: "server",
            message
          });
        }
      });

      setFormError(
        Object.values(error.fieldErrors || {})[0] || error.message || "Registration failed"
      );
    }
  };

  return (
    <div className="auth-shell">
      <Card className="auth-card">
        <p className="eyebrow">Guided Signup</p>
        <h2>Create a trusted marketplace account</h2>
        <p className="lead">
          Create one general account with full marketplace access. Role setup can be
          reintroduced later from platform settings.
        </p>
        <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-row two-up">
            <Input
              autoFocus
              error={errors.firstName?.message}
              label="First name"
              {...register("firstName")}
            />
            <Input
              error={errors.lastName?.message}
              label="Last name"
              {...register("lastName")}
            />
          </div>
          <Input error={errors.email?.message} label="Email" {...register("email")} />
          <Input
            error={errors.password?.message}
            helperText="Use at least 8 characters with uppercase, lowercase and a number."
            label="Password"
            type="password"
            {...register("password")}
          />
          {formError ? (
            <Alert
              description={formError}
              title="Registration failed"
              tone="danger"
            />
          ) : null}
          <Button disabled={!isDirty || isSubmitting} type="submit">
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </form>
        <p className="muted-line">
          Already have access? <Link to="/auth/login">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}
