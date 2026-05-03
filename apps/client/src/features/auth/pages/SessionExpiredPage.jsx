import { Link } from "react-router-dom";
import { Alert, Button, Card } from "@/shared/ui/index.js";

export default function SessionExpiredPage() {
  return (
    <div className="auth-shell">
      <Card className="auth-card">
        <p className="eyebrow">Session Timeout</p>
        <h2>Your session expired for security reasons</h2>
        <Alert
          description="The API client attempted a silent refresh first. When that fails, we clear auth state and redirect here."
          title="Secure logout applied"
          tone="warning"
        />
        <Link to="/auth/login">
          <Button type="button">Sign in again</Button>
        </Link>
      </Card>
    </div>
  );
}
