import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api.js";
import { useAuth } from "../state/AuthContext.jsx";

export function LoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [status, setStatus] = useState({
    type: "idle",
    message: ""
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "loading", message: "Signing in..." });

    try {
      const payload = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSession(payload.data);
      setStatus({ type: "success", message: "Login successful" });
      navigate("/dashboard");
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  return (
    <section className="auth-card card">
      <h2>Login</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                email: event.target.value
              }))
            }
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                password: event.target.value
              }))
            }
            minLength={8}
            required
          />
        </label>
        <button type="submit">Sign In</button>
        <p className={`status ${status.type}`}>{status.message}</p>
      </form>
    </section>
  );
}
