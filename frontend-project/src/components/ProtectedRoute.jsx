import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../services/api";

function ProtectedRoute({ children }) {
  const [auth, setAuth] = useState(null); // null = checking, true = ok, false = not logged in

  useEffect(() => {
    api
      .get("/me")
      .then(() => setAuth(true))
      .catch(() => setAuth(false));
  }, []);

  // Still checking session
  if (auth === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (!auth) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;