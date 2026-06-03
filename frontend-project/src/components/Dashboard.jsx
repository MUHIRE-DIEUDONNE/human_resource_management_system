import { useEffect, useState } from "react";
import {
  Users,
  Building2,
  Briefcase,
  UserCog,
} from "lucide-react";

import api from "../services/api";
import Navbar from "./Navbar";

function Dashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    positions: 0,
    users: 0,
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
    loadUser();
  }, []);

  /* ===================== USER ===================== */
  const loadUser = async () => {
    try {
      const res = await api.get("/me");
      setUser(res.data);
    } catch {
      console.log("Not logged in");
    }
  };

  /* ===================== STATS ===================== */
  const loadDashboard = async () => {
    try {
      const [employees, departments, positions, users] =
        await Promise.all([
          api.get("/employees"),
          api.get("/departments"),
          api.get("/positions"),
          api.get("/users"),
        ]);

      setStats({
        employees: employees.data?.length || 0,
        departments: departments.data?.length || 0,
        positions: positions.data?.length || 0,
        users: users.data?.length || 0,
      });
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const total =
    stats.employees +
    stats.departments +
    stats.positions +
    stats.users;

  /* percentage helper */
  const percent = (value) =>
    total ? Math.round((value / total) * 100) : 0;

  const cards = [
    {
      title: "Employees",
      value: stats.employees,
      icon: <Users size={28} />,
      color: "bg-blue-600",
    },
    {
      title: "Departments",
      value: stats.departments,
      icon: <Building2 size={28} />,
      color: "bg-green-600",
    },
    {
      title: "Positions",
      value: stats.positions,
      icon: <Briefcase size={28} />,
      color: "bg-orange-600",
    },
    {
      title: "Users",
      value: stats.users,
      icon: <UserCog size={28} />,
      color: "bg-purple-600",
    },
  ];

  return (
    <>
      <Navbar />

      {/* IMPORTANT: fix navbar overlap */}
      <div className="pt-20 min-h-screen bg-slate-100 p-4 md:p-8">

        <div className="max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h1 className="text-3xl font-bold">Dashboard</h1>

            <p className="text-slate-600 mt-2">
              Welcome{" "}
              <span className="font-semibold">
                {user?.firstname || user?.username || "User"}
              </span>
            </p>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="text-center text-gray-500">
              Loading dashboard...
            </div>
          ) : (
            <>
              {/* ================= CARDS ================= */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                {cards.map((c, i) => (
                  <div
                    key={i}
                    className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition"
                  >
                    <div className="flex justify-between">
                      <div>
                        <p className="text-gray-500">{c.title}</p>
                        <h2 className="text-3xl font-bold mt-2">
                          {c.value}
                        </h2>
                      </div>
                      <div className={c.color + " text-white p-2 rounded-lg"}>
                        {c.icon}
                      </div>
                    </div>
                  </div>
                ))}

              </div>

              {/* ================= SIMPLE BAR CHART ================= */}
              <div className="bg-white mt-8 p-6 rounded-xl shadow">

                <h2 className="text-xl font-semibold mb-4">
                  System Distribution (Simple Chart)
                </h2>

                <div className="space-y-4">

                  {cards.map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.title}</span>
                        <span>{percent(item.value)}%</span>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className={item.color + " h-4 rounded-full"}
                          style={{ width: `${percent(item.value)}%` }}
                        />
                      </div>
                    </div>
                  ))}

                </div>
              </div>

              {/* ================= SUMMARY ================= */}
              <div className="bg-white mt-6 p-6 rounded-xl shadow">
                <h2 className="text-xl font-semibold mb-2">
                  System Overview
                </h2>

                <p className="text-gray-600">
                  This HRMS tracks employees, departments, positions,
                  and system users. The visualization above shows
                  the distribution of records across modules.
                </p>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}

export default Dashboard;