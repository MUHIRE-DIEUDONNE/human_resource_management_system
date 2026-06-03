import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const login = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/login", form);

      // ✅ store session user
      sessionStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      // ✅ redirect
      navigate("/dashboard");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Login Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center items-center px-4">

      <div className="bg-white shadow-xl rounded-xl w-full max-w-md p-8">

        <div className="text-center mb-6">
          <LogIn size={50} className="mx-auto text-blue-600" />

          <h1 className="text-3xl font-bold mt-3">
            HRMS Login
          </h1>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={login} className="space-y-4">

          <input
            type="text"
            name="username"
            placeholder="Username"
            className="w-full border p-3 rounded"
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full border p-3 rounded"
            onChange={handleChange}
            required
          />

          <button
            disabled={loading}
            className={`w-full p-3 rounded text-white ${
              loading
                ? "bg-blue-300"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="text-center mt-5">
          Don't have an account?
          <Link to="/register" className="text-blue-600 ml-2">
            Create Account
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Login;