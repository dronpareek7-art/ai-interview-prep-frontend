import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  Check,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import loginArt from "../../../assets/images/login-left.webp";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
const LEVELS = ["Too short", "Weak", "Okay", "Good", "Strong"];

function strength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw.length < 8 ? Math.min(s, 1) : Math.max(s, 1);
}

// Poster tilts toward the cursor, with two floating "live" chips
function Poster() {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 140, damping: 18 });
  const sy = useSpring(y, { stiffness: 140, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const move = (e) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <div className="poster-wrap" onMouseMove={move} onMouseLeave={leave}>
      <motion.div
        className="poster-tilt"
        style={{ rotateX, rotateY }}
        initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <img
          className="poster"
          src={loginArt}
          width="662"
          height="951"
          alt="PeakPrep - Your next role is within reach."
        />
        <span className="chip a">
          <Check /> Resume parsed
        </span>
        <span className="chip b">
          <Sparkles /> 85% role match
        </span>
      </motion.div>
    </div>
  );
}

export default function AuthForm({ register = false }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, loading, handleLogin, handleRegister } = useAuth();
  const [visible, toggle] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(state?.email ?? "");
  const [pw, setPw] = useState("");
  const [caps, setCaps] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const level = strength(pw);

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (register && !fields.username.trim())
      return setError("Enter a username.");
    setBusy(true);
    try {
      await (register ? handleRegister : handleLogin)({
        ...fields,
        username: fields.username?.trim(),
      });
    } catch (err) {
      if (!register && err.status === 401) {
        navigate("/register", { state: { email: fields.email, failedLogin: true } });
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Poster />
      <form onSubmit={submit} onChange={() => setError("")}>
        <div className="switch" data-mode={register ? "register" : "login"}>
          <Link className={!register ? "active" : ""} to="/login" state={{ email }}>
            Log in
          </Link>
          <Link className={register ? "active" : ""} to="/register">
            Register
          </Link>
        </div>
        <h1>{register ? "Create account" : "Welcome back"}</h1>
        <p className="lead">
          {register && state?.failedLogin ? (
            <>
              Login failed. New here? Create an account below. Already registered?{" "}
              <Link to="/login" state={{ email: state.email }}>
                Try login again
              </Link>
            </>
          ) : register ? (
            "Build your personalized interview plan in about a minute."
          ) : (
            "Log in to continue your interview prep."
          )}
        </p>

        {register && (
          <div className="field">
            <label htmlFor="username">Username</label>
            <div className="box">
              <UserRound />
              <input
                id="username"
                name="username"
                autoComplete="name"
                placeholder="Your name"
                required
              />
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className="box">
            <Mail />
            <input
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              type="email"
              required
            />
            {emailOk(email) && <Check className="ok" aria-label="Looks good" />}
          </div>
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="box">
            <LockKeyhole />
            <input
              id="password"
              name="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
              onBlur={() => setCaps(false)}
              autoComplete={register ? "new-password" : "current-password"}
              type={visible ? "text" : "password"}
              minLength={register ? 8 : undefined}
              required
              placeholder={register ? "At least 8 characters" : "Enter your password"}
            />
            <button
              type="button"
              className="eye"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => toggle(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {caps && (
            <div className="hint" role="status">
              <TriangleAlert /> Caps Lock is on
            </div>
          )}
          {register && pw && (
            <>
              <div className="strength" data-level={level}>
                <i /><i /><i /><i />
              </div>
              <div className="strength-label">Password strength: {LEVELS[level]}</div>
            </>
          )}
        </div>

        {error && (
          <motion.p
            role="alert"
            key={error}
            initial={{ opacity: 0, x: 0 }}
            animate={{ opacity: 1, x: [0, -7, 7, -5, 5, 0] }}
            transition={{ duration: 0.45 }}
          >
            {error}
          </motion.p>
        )}

        <button disabled={loading || busy} className="btn btn-primary submit">
          {busy ? (
            <>
              <span className="spinner" /> Please wait…
            </>
          ) : (
            <>
              {register ? "Create account" : "Log in"}
              <ArrowRight className="arrow" />
            </>
          )}
        </button>
        <footer>
          {register ? (
            <>
              Already have an account? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New to PeakPrep? <Link to="/register">Create account</Link>
            </>
          )}
        </footer>
      </form>
    </main>
  );
}
