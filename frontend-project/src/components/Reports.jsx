import { useEffect, useState } from "react";
import {
  FileBarChart,
  Calendar,
  CalendarDays,
  CalendarRange,
  Search,
  Users,
  Download,
  BedDouble,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../services/api";

// 💡 Synced with your updated database schema options
const STATUS_COLORS = {
  "Active":      "bg-green-600",
  "Inactive":    "bg-slate-500",
  "On Leave":    "bg-orange-500",
  "Blacklisted": "bg-red-700",
  "Deceased":    "bg-gray-700",
  "On Mission":  "bg-blue-600",
};

const STATUS_DESCRIPTIONS = {
  "Active":      "Currently working",
  "Inactive":    "Temporarily not working",
  "On Leave":    "On approved leave",
  "Blacklisted": "Banned from rehire",
  "Deceased":    "Passed away",
  "On Mission":  "On field assignment",
};

const ALL_STATUSES = Object.keys(STATUS_COLORS);

function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [employees, setEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [onLeave, setOnLeave] = useState([]);
  const [search, setSearch] = useState("");
  const [leaveSearch, setLeaveSearch] = useState("");

  useEffect(() => {
    loadReport(reportType);
  }, [reportType]);

  useEffect(() => {
    loadAllEmployees();
    loadOnLeave();
  }, []);

  const loadReport = async (type) => {
    try {
      const res = await api.get(`/reports/${type}`);
      setEmployees(res.data);
    } catch (error) {
      console.error("Error loading report metrics:", error);
    }
  };

  // Load ALL employees for status counter blocks
  const loadAllEmployees = async () => {
    try {
      const res = await api.get("/employees");
      setAllEmployees(res.data);
    } catch (error) {
      console.error("Error fetching base employee matrix:", error);
    }
  };

const loadOnLeave = async () => {
  try {
    const res = await api.get("/reports/on-leave");
    setOnLeave(res.data || []);
  } catch (error) {
    console.error("Error fetching leave dataset:", error);
    setOnLeave([]);
  }
};

  const filteredEmployees = employees.filter((e) =>
    `${e.empfirstname} ${e.emplastname} ${e.empemail} ${e.empstatus} ${e.departmentname || ""} ${e.posname || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredOnLeave = onLeave.filter((e) =>
    `${e.empfirstname} ${e.emplastname} ${e.empemail} ${e.leave_type || ""} ${e.departmentname || ""} ${e.posname || ""}`
      .toLowerCase()
      .includes(leaveSearch.toLowerCase())
  );

  // Count metrics per status from global pool
  const statusCounts = ALL_STATUSES.reduce((acc, status) => {
    acc[status] = allEmployees.filter((e) => e.empstatus === status).length;
    return acc;
  }, {});

  /* ===========================
      CSV EXPORT PROCESSORS
  =========================== */
  const today = () => new Date().toISOString().split("T")[0];

  const triggerCSVDownload = (headers, rows, filename) => {
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (filteredEmployees.length === 0) { alert("No data to download."); return; }
    triggerCSVDownload(
      ["First Name","Last Name","Gender","Email","Telephone","Department","Position","Hire Date","Status"],
      filteredEmployees.map((emp) => [
        emp.empfirstname, emp.emplastname, emp.empgender, emp.empemail,
        emp.emptelephone, emp.departmentname || "-", emp.posname || "-",
        new Date(emp.emphiredate).toLocaleDateString(), emp.empstatus,
      ]),
      `report_${reportType}_${today()}`
    );
  };

  const downloadLeaveCSV = () => {
    if (filteredOnLeave.length === 0) { alert("No leave data to download."); return; }
    triggerCSVDownload(
      ["First Name","Last Name","Email","Department","Position","Leave Type","Start Date","End Date","Reason"],
      filteredOnLeave.map((emp) => [
        emp.empfirstname, emp.emplastname, emp.empemail,
        emp.departmentname || "-", emp.posname || "-", emp.leave_type,
        emp.start_date ? new Date(emp.start_date).toLocaleDateString() : "-",
        emp.end_date ? new Date(emp.end_date).toLocaleDateString() : "-",
        emp.reason || "-",
      ]),
      `report_on_leave_${today()}`
    );
  };

  const downloadStatusCSV = () => {
    triggerCSVDownload(
      ["Status", "Description", "Total"],
      ALL_STATUSES.map((s) => [s, STATUS_DESCRIPTIONS[s], statusCounts[s]]),
      `report_status_summary_${today()}`
    );
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <div className="flex items-center gap-3">
              <FileBarChart size={35} className="text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold">Employee Reports</h1>
                <p className="text-slate-500">
                  Daily, Monthly and Yearly Employee Reports
                </p>
              </div>
            </div>
          </div>

          {/* WORKFORCE STATUS OVERVIEW METRICS */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Workforce Status Overview</h2>
                <p className="text-slate-500 text-sm">
                  Total count of all employees by current status
                </p>
              </div>
              <button
                onClick={downloadStatusCSV}
                className="bg-slate-700 text-white px-4 py-2 rounded flex items-center gap-2 text-sm font-medium transition-all hover:bg-slate-800"
              >
                <Download size={16} />
                Download
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Total Card spanning full upper metrics segment */}
              <div className="col-span-2 sm:col-span-3 lg:col-span-6 bg-slate-800 text-white rounded-xl p-5 flex justify-between items-center">
                <div>
                  <p className="text-slate-300 text-sm">Total Registered Workforce</p>
                  <h2 className="text-4xl font-bold">{allEmployees.length}</h2>
                </div>
                <Users size={40} className="text-slate-400" />
              </div>

              {/* Individual Sync Status metric tracking modules */}
              {ALL_STATUSES.map((status) => (
                <div
                  key={status}
                  className="bg-white border rounded-xl p-4 flex flex-col gap-1 shadow-sm border-slate-200"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded text-white font-semibold ${STATUS_COLORS[status]}`}
                    >
                      {status}
                    </span>
                    <span className="text-2xl font-bold text-slate-800 leading-none">
                      {statusCounts[status] || 0}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                    {STATUS_DESCRIPTIONS[status]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* REPORT FILTER CHIPS TIMEFRAME TOGGLE SECTION */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setReportType("daily")}
                className={`px-5 py-3 rounded flex items-center gap-2 font-medium transition-all ${
                  reportType === "daily" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                <Calendar size={18} />
                Daily
              </button>

              <button
                onClick={() => setReportType("monthly")}
                className={`px-5 py-3 rounded flex items-center gap-2 font-medium transition-all ${
                  reportType === "monthly" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                <CalendarDays size={18} />
                Monthly
              </button>

              <button
                onClick={() => setReportType("yearly")}
                className={`px-5 py-3 rounded flex items-center gap-2 font-medium transition-all ${
                  reportType === "yearly" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                <CalendarRange size={18} />
                Yearly
              </button>
            </div>
          </div>

          {/* SEARCH + DOWNLOAD — REGULAR METRIC REPORTS */}
          <div className="bg-white rounded-xl shadow p-4 mb-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, department, position or status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border p-3 pl-10 rounded text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={downloadCSV}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded flex items-center gap-2 whitespace-nowrap text-sm font-semibold transition-all"
              >
                <Download size={18} />
                Download CSV
              </button>
            </div>
          </div>

          {/* MAIN HIRE REPORT TABLE FRAME */}
          <div className="bg-white rounded-xl shadow overflow-x-auto mb-10 border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="p-3 text-left">First Name</th>
                  <th className="p-3 text-left">Last Name</th>
                  <th className="p-3 text-left">Gender</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Telephone</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Position</th>
                  <th className="p-3 text-left">Hire Date</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((employee) => (
                    <tr key={employee.employee_id} className="border-b hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-medium text-slate-800">{employee.empfirstname}</td>
                      <td className="p-3 text-slate-700">{employee.emplastname}</td>
                      <td className="p-3 text-slate-600">{employee.empgender}</td>
                      <td className="p-3 text-slate-600">{employee.empemail}</td>
                      <td className="p-3 text-slate-600">{employee.emptelephone}</td>
                      <td className="p-3 text-slate-600">{employee.departmentname || "-"}</td>
                      <td className="p-3 text-slate-600">{employee.posname || "-"}</td>
                      <td className="p-3 text-slate-600">
                        {employee.emphiredate ? new Date(employee.emphiredate).toLocaleDateString() : "-"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded text-white text-xs font-semibold tracking-wide shadow-sm ${
                            STATUS_COLORS[employee.empstatus] || "bg-slate-400"
                          }`}
                        >
                          {employee.empstatus}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center p-8 text-slate-400 font-medium">
                      No records found for this operational period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* SECTION ANCHOR: EMPLOYEES CURRENTLY ON LEAVE */}
          <div className="bg-white rounded-xl shadow p-6 mb-4 border-l-4 border-orange-500">
            <div className="flex items-center gap-3">
              <BedDouble size={28} className="text-orange-500" />
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Employees Currently on Leave</h2>
                <p className="text-slate-500 text-sm">
                  Active records where today's date falls inside the approved leave duration windows.
                </p>
              </div>
            </div>
          </div>

          {/* SEARCH + DOWNLOAD FOR THE LEAVE SUB-TABLE SYSTEM */}
          <div className="bg-white rounded-xl shadow p-4 mb-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, department, leave type..."
                  value={leaveSearch}
                  onChange={(e) => setLeaveSearch(e.target.value)}
                  className="w-full border p-3 pl-10 rounded text-sm focus:outline-none focus:border-orange-400"
                />
              </div>
              <button
                onClick={downloadLeaveCSV}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded flex items-center gap-2 whitespace-nowrap text-sm font-semibold transition-all"
              >
                <Download size={18} />
                Download Leave CSV
              </button>
            </div>
          </div>

          {/* ON-LEAVE DATA DISCOVERY WORKFLOW INTERFACE */}
          <div className="bg-white rounded-xl shadow overflow-x-auto border border-orange-100 mb-6">
            <table className="w-full text-sm">
              <thead className="bg-orange-500 text-white">
                <tr>
                  <th className="p-3 text-left">First Name</th>
                  <th className="p-3 text-left">Last Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Position</th>
                  <th className="p-3 text-left">Leave Type</th>

                </tr>
              </thead>
              <tbody>
                {filteredOnLeave.length > 0 ? (
                  filteredOnLeave.map((emp, index) => (
                    // 💡 Added protective loop key tracking parameters for clean re-renders
                    <tr key={emp.leave_id || emp.employee_id || index} className="border-b hover:bg-orange-50/50 transition-colors">
                      <td className="p-3 font-medium text-slate-800">{emp.empfirstname}</td>
                      <td className="p-3 text-slate-700">{emp.emplastname}</td>
                      <td className="p-3 text-slate-600">{emp.empemail}</td>
                      <td className="p-3 text-slate-600">{emp.departmentname || "-"}</td>
                      <td className="p-3 text-slate-600">{emp.posname || "-"}</td>
                      <td className="p-3">
                        <span className="bg-orange-100 text-orange-800 px-2.5 py-1 rounded text-xs font-semibold tracking-wide border border-orange-200">
                          {emp.leave_type || "General Leave"}
                        </span>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center p-8 text-slate-400 font-medium">
                      No employees are currently logged on active leave schedules.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </>
  );
}

export default Reports;