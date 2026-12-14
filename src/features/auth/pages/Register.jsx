import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const Register = () => {
  const { handleRegister, loading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Backend jaisi hi validation, taaki bekar request na jaye
    if (!formData.username.trim()) {
      return setError("Username required hai");
    }
    if (formData.password.length < 8) {
      return setError("Password kam se kam 8 characters ka hona chahiye");
    }

    try {
      await handleRegister({
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      // Backend register pe cookie set kar deta hai, to user already logged in hai
      navigate("/");
    } catch (err) {
      setError(err.message); // 409 pe "Account already exists..." dikhega
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        <p className="subtitle">Interview prep shuru karne ke liye register karo</p>

        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            name="username"
            placeholder="rahul_sharma"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="rahul@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button className="button primary-button" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="switch-text">
          Pehle se account hai? <Link to="/login">Login karo</Link>
        </p>
      </form>
    </main>
  );
};

export default Register;