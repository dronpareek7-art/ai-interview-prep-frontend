import { initializeApp } from "firebase/app";
import {
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

const messages = {
  "auth/popup-blocked": "Allow pop-ups for this site and try again.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/unauthorized-domain": "Google sign-in is unavailable on this domain.",
  "auth/operation-not-allowed": "Google sign-in is currently disabled.",
};

function getFirebaseAuth() {
  if (!Object.values(config).every(Boolean)) {
    throw new Error("Firebase isn't configured. Please use a password.");
  }
  return initializeAuth(initializeApp(config), {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
}

async function getToken(auth, credential) {
  try {
    return await credential.user.getIdToken();
  } finally {
    await signOut(auth);
  }
}

export async function sendEmailLink(email) {
  await sendSignInLinkToEmail(getFirebaseAuth(), email, {
    url: new URL("/email-link", window.location.origin).href,
    handleCodeInApp: true,
  });
}

export async function redeemEmailLink(email, url) {
  const auth = getFirebaseAuth();
  if (!isSignInWithEmailLink(auth, url)) {
    throw new Error("Invalid sign-in link");
  }
  return getToken(auth, await signInWithEmailLink(auth, email, url));
}

export async function getGoogleIdToken() {
  try {
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return await getToken(auth, await signInWithPopup(auth, provider));
  } catch (error) {
    if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(error.code)) {
      return null;
    }
    throw new Error(messages[error.code] || "Google sign-in failed. Please try again.", {
      cause: error,
    });
  }
}
