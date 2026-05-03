import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api.js";
import { useAuth } from "../state/AuthContext.jsx";

export function RegisterPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const [status, setStatus] = useState({
    type: "idle",
    message: ""
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "loading", message: "Creating account..." });

    try {
      const payload = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSession(payload.data);
      setStatus({ type: "success", message: "Account ready" });
      navigate("/dashboard");
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  return (
    <section className="auth-card card">
      <h2>Create account</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          First name
          <input
            type="text"
            value={form.firstName}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                firstName: event.target.value
              }))
            }
            required
          />
        </label>
        <label>
          Last name
          <input
            type="text"
            value={form.lastName}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                lastName: event.target.value
              }))
            }
            required
          />
        </label>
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
        <button type="submit">Create Account</button>
        <p className={`status ${status.type}`}>{status.message}</p>
      </form>
    </section>
  );
}
