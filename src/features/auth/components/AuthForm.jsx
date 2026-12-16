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
import { getGoogleIdToken } from "../services/firebase";
import EmailLinkForm from "./EmailLinkForm";
import SiteFooter from "../../../components/SiteFooter";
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

export default function AuthForm({ register = false, emailLink = false }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, loading, handleLogin, handleRegister, handleFirebaseLogin } = useAuth();
  const [visible, toggle] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(null);
  const busy = loading || pending !== null;
  const [email, setEmail] = useState(state?.email ?? "");
  const [pw, setPw] = useState("");
  const [caps, setCaps] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const level = strength(pw);

  async function continueWithGoogle() {
    if (busy) return;
    setError("");
    setPending("google");
    try {
      const token = await getGoogleIdToken();
      if (token) await handleFirebaseLogin(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(null);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (register && !fields.username.trim())
      return setError("Enter a username.");
    setPending("email");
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
      setPending(null);
    }
  }

  return (
    <main className="auth-page">
      <Poster />
      {emailLink ? <EmailLinkForm /> : (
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

        <button type="button" className="btn google-login" onClick={continueWithGoogle}
          disabled={busy} aria-busy={pending === "google"}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/>
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88Z"/>
            <path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.57 10.57 0 0 0 12 1a11 11 0 0 0-9.82 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"/>
          </svg>
          {pending === "google" ? "Connecting to Google…" : "Continue with Google"}
        </button>
        <Link className="btn email-link-login" to="/email-link" state={{ email }}>
          <Mail aria-hidden="true" /> Continue with email link
        </Link>
        <div className="auth-divider">or use a password</div>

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

        <button disabled={busy} className="btn btn-primary submit">
          {pending === "email" ? (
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
      )}
      <div className="auth-footer">
        <SiteFooter compact />
      </div>
    </main>
  );
}
