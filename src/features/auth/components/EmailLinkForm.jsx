import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { redeemEmailLink, sendEmailLink } from "../services/firebase";

const errors = {
  "auth/too-many-requests": "Too many attempts. Please wait before trying again.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/operation-not-allowed": "Email link sign-in is currently disabled.",
};

export default function EmailLinkForm() {
  const { state, search } = useLocation();
  const { loading, handleFirebaseLogin } = useAuth();
  const [email, setEmail] = useState(state?.email ?? "");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const confirming = new URLSearchParams(search).has("oobCode");

  async function submit(event) {
    event.preventDefault();
    if (pending || loading) return;
    setPending(true);
    setError("");
    try {
      if (confirming) {
        const token = await redeemEmailLink(email.trim(), window.location.href);
        await handleFirebaseLogin(token);
      } else {
        await sendEmailLink(email.trim());
        setSent(true);
      }
    } catch (err) {
      setError(errors[err.code] || (confirming
        ? "Couldn’t sign in. Check the email address or request a new link."
        : "Couldn’t send the link. Please try again later."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="email-link-form" onSubmit={submit}>
      <h1>{confirming ? "Confirm your email" : sent ? "Check your inbox" : "Sign in by email"}</h1>
      <p className="lead" role="status">
        {confirming ? "Enter the email address that received this link."
          : sent ? <>We sent a sign-in link to <strong>{email}</strong>. Check your spam folder too.</>
          : "We’ll send you a link to sign in or create an account without a password."}
      </p>
      {sent ? (
        <button type="button" className="btn submit" onClick={() => setSent(false)}>
          Send another link
        </button>
      ) : (
        <>
          <div className="field">
            <label htmlFor="link-email">Email address</label>
            <div className="box">
              <Mail aria-hidden="true" />
              <input id="link-email" type="email" autoComplete="email" required
                placeholder="you@example.com" value={email} disabled={pending}
                onChange={(event) => { setEmail(event.target.value); setError(""); }} />
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="btn btn-primary submit" disabled={pending || loading}>
            {pending ? "Please wait…" : confirming ? "Sign in" : "Send sign-in link"}
          </button>
        </>
      )}
      <footer>
        {confirming && <Link replace to="/email-link">Request a new link</Link>}
        <Link replace to="/login">Back to login</Link>
      </footer>
    </form>
  );
}
