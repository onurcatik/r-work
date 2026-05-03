import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { authApi } from "@/features/auth/api.js";
import { forgotPasswordSchema } from "@/features/auth/schemas.js";
import { Alert, Button, Card, Input } from "@/shared/ui/index.js";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  const onSubmit = async (values) => {
    setFormError("");

    try {
      const result = await authApi.requestPasswordReset(values);
      setSentTo(result.email);
    } catch (error) {
      setFormError(error.message || "Unable to queue reset instructions right now.");
    }
  };

  return (
    <div className="auth-shell">
      <Card className="auth-card">
        <p className="eyebrow">Password Reset</p>
        <h2>Recover your account safely</h2>
        <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
          <Input
            autoFocus
            error={errors.email?.message}
            label="Work email"
            {...register("email")}
          />
          {sentTo ? (
            <Alert
              description={`Reset instructions are ready for ${sentTo}.`}
              title="Check your inbox"
              tone="success"
            />
          ) : null}
          {formError ? (
            <Alert
              description={formError}
              title="Reset request failed"
              tone="danger"
            />
          ) : null}
          <Button disabled={!isDirty || isSubmitting} type="submit">
            {isSubmitting ? "Sending..." : "Send reset link"}
          </Button>
        </form>
        <p className="muted-line">
          <Link to="/auth/login">Back to sign in</Link>
        </p>
      </Card>
    </div>
  );
}
