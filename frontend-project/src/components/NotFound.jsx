import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

function NotFound() {
  // 1. Retrieve the user from localStorage
  const user = localStorage.getItem("user");

  // 2. Strict Boolean check: 
  // Prevents string "null", string "undefined", or empty strings "" from tricking the app into thinking a user is logged in.
  const isLoggedIn = !!user && user !== "null" && user !== "undefined";

  return (
    <div className="min-h-screen flex justify-center items-center bg-slate-100 px-4">
      <div className="bg-white p-10 rounded-xl shadow-lg text-center max-w-md w-full">
        
        {/* Warning Icon */}
        <AlertTriangle size={70} className="mx-auto text-red-500" />

        {/* 404 Header */}
        <h1 className="text-5xl font-bold mt-4 text-slate-800">404</h1>

        {/* Message */}
        <p className="text-slate-600 mt-3">
          The page you are looking for does not exist.
        </p>

        {/* Strict Conditional Redirect Link */}
        <Link
          to={isLoggedIn ? "/dashboard" : "/"}
          className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-200"
        >
          {isLoggedIn ? "Go To Dashboard" : "Go Home"}
        </Link>

      </div>
    </div>
  );
}

export default NotFound;