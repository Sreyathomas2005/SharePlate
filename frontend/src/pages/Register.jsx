
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, User, Mail, Lock, Phone, MapPin, ArrowRight } from "lucide-react";
import api from "../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "DONOR",
    phone: "",
    address: "",
    city: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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
    setSuccess("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", form);

      if (response.data.role === "NGO") {
        setSuccess(
          "Your NGO registration has been submitted. Please wait for Admin approval before logging in."
        );
        return;
      }

      localStorage.setItem("shareplateToken", response.data.token);
      localStorage.setItem("shareplateUser", JSON.stringify(response.data));

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Registration failed. Please check your details and try again."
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
          <span className="section-label">BE PART OF SOMETHING GOOD</span>
          <h1>One small step.<br /><span>A meaningful change.</span></h1>
          <p>
            Join a community that believes good food should reach
            people, not go to waste.
          </p>
        </div>

        <div className="auth-visual-bottom">
          Together, we can make every meal count.
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-form-container">
          <Link to="/" className="back-home">← Back to home</Link>

          <span className="section-label">CREATE YOUR ACCOUNT</span>
          <h2>Join SharePlate</h2>
          <p className="auth-subtitle">
            Create your account and start making a difference.
          </p>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="donor-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <label>Full name</label>
            <div className="auth-input">
              <User size={18} />
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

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
                placeholder="At least 8 characters"
                minLength="8"
                required
              />
            </div>

            <label>Choose your role</label>
            <select
              className="auth-select"
              name="role"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="DONOR">Food Donor</option>
              <option value="NGO">NGO / Organisation</option>
              <option value="VOLUNTEER">Volunteer</option>
            </select>

            <label>Phone number</label>
            <div className="auth-input">
              <Phone size={18} />
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <label>Address</label>
            <div className="auth-input">
              <MapPin size={18} />
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter your address"
              />
            </div>

            <label>City</label>
            <input
              className="auth-plain-input"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Enter your city"
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
