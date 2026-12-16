import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "" : import.meta.env.VITE_BASE_URL,
  withCredentials: true,
});

const handleError = (error) => {
  const failure = new Error(
    error.response?.data?.message || error.message || "Something went wrong"
  );
  failure.status = error.response?.status;
  throw failure;
};

export async function register(username, email, password) {
  try {
    const response = await api.post("/api/auth/register", {
      username,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
}

export async function login(email, password) {
  try {
    const response = await api.post("/api/auth/login", { email, password });
    return response.data;
  } catch (error) {
    handleError(error);
  }
}

export async function firebaseLogin(idToken) {
  try {
    const response = await api.post("/api/auth/firebase-login", { idToken });
    return response.data;
  } catch (error) {
    handleError(error);
  }
}

export async function logout() {
  try {
    const response = await api.post("/api/auth/logout");
    return response.data;
  } catch (error) {
    handleError(error);
  }
}

export async function getMe() {
  try {
    const response = await api.post("/api/auth/get-me");
    return response.data;
  } catch (error) {
    handleError(error);
  }
}
