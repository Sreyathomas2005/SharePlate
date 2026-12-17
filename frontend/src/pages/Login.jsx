
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, Mail, Lock, ArrowRight } from "lucide-react";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/login", form);

      localStorage.setItem("shareplateToken", response.data.token);
      localStorage.setItem("shareplateUser", JSON.stringify(response.data));

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Link to="/" className="logo auth-logo">
          <span className="logo-icon"><Leaf size={22} /></span>
          <span>share<span className="logo-light">plate</span></span>
        </Link>

        <div className="auth-visual-content">
          <span className="section-label">WELCOME BACK</span>
          <h1>Good to see<br /><span>you again.</span></h1>
          <p>
            Your next good deed could be just one login away.
            Let's continue making a difference.
          </p>
        </div>

        <div className="auth-visual-bottom">
          Good food. Good people. A better tomorrow.
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-form-container login-container">
          <Link to="/" className="back-home">← Back to home</Link>

          <span className="section-label">YOUR SHAREPLATE ACCOUNT</span>
          <h2>Welcome back</h2>
          <p className="auth-subtitle">
            Enter your details to access your account.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>Email address</label>
            <div className="auth-input">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <label>Password</label>
            <div className="auth-input">
              <Lock size={18} />
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
