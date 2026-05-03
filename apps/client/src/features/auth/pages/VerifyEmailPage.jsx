import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "@/features/auth/api.js";
import { Alert, Button, Card, Input } from "@/shared/ui/index.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pushToast = useUiStore((state) => state.pushToast);
  const setSession = useAuthStore((state) => state.setSession);
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [formError, setFormError] = useState("");
  const email = searchParams.get("email") || "";
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerify = async () => {
    if (!token.trim()) {
      setFormError("Verification token is required.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      const session = await authApi.verifyEmail({ token: token.trim() });
      setSession(session);
      pushToast({
        title: "Email verified",
        description: "Your session is now active and ready for onboarding.",
        tone: "success"
      });
      navigate("/app/onboarding");
    } catch (error) {
      setFormError(error.message || "Verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <Card className="auth-card">
        <p className="eyebrow">Email Verification</p>
        <h2>Activate your marketplace session</h2>
        <p className="lead">
          {email
            ? `${email} adresine giden dogrulama baglantisini kullan veya token degerini buraya yapistir.`
            : "Email dogrulamasi tamamlanmadan ilan yayinlama, satin alma ve basvuru akislari aktif edilmez."}
        </p>

        <div className="form-grid">
          <Input
            autoFocus
            label="Verification token"
            onChange={(event) => setToken(event.target.value)}
            placeholder="Paste the token from your email"
            value={token}
          />

          {formError ? (
            <Alert
              description={formError}
              title="Verification failed"
              tone="danger"
            />
          ) : (
            <Alert
              description="Development modunda backend dogrulama tokenini register cevabinda dondurebilir."
              title="Secure activation"
              tone="info"
            />
          )}

          <div className="inline-actions">
            <Button disabled={isSubmitting} onClick={handleVerify} type="button">
              {isSubmitting ? "Verifying..." : "Verify email"}
            </Button>
            <Link to="/auth/login">
              <Button type="button" variant="secondary">
                Go to sign in
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
