import { createBrowserRouter, Navigate, replace } from "react-router-dom";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/register";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,  
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
]);
