import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, register } from "../services/api";
import { saveAuthSession } from "../services/auth";

function Login({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "admin@smartcity.local",
    password: "admin123",
    role: "admin",
  });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setInfo("");
    try {
      if (mode === "register") {
        await register(form);
        setInfo("Registration successful. You can now sign in.");
        setMode("login");
        return;
      }

      const session = await login({ email: form.email, password: form.password });
      saveAuthSession(session);
      onAuthenticated?.(session);
      navigate("/");
    } catch (apiError) {
      setError(apiError.response?.data?.detail ?? "Authentication failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="glass-card w-full max-w-lg rounded-[2rem] p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-sky-300">Secure Access</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">City operator authentication</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Use the seeded admin account for the authority dashboard or register a citizen account for reporting and monitoring.
        </p>

        <div className="mt-6 flex gap-3">
          <button className={`action-button ${mode === "login" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950/70 text-slate-200"}`} type="button" onClick={() => setMode("login")}>
            Login
          </button>
          <button className={`action-button ${mode === "register" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950/70 text-slate-200"}`} type="button" onClick={() => setMode("register")}>
            Register
          </button>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {mode === "register" ? (
            <>
              <input className="field-input" name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
              <select className="field-input" name="role" value={form.role} onChange={handleChange}>
                <option value="user">Citizen</option>
                <option value="admin">Admin</option>
              </select>
            </>
          ) : null}
          <input className="field-input" name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required />
          <input className="field-input" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" required />
          <button className="action-button w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400" type="submit">
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
        {info ? <p className="mt-4 text-sm text-emerald-300">{info}</p> : null}

        <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
          <span>Admin demo: admin@smartcity.local / admin123</span>
          <Link className="text-sky-300 hover:text-sky-200" to="/">
            Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
