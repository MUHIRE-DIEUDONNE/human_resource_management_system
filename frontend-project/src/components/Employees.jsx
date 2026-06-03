import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Users,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../services/api";

const STATUS_OPTIONS = [
  "Active",
  "Inactive",
  "On Leave",
  "Blacklisted",
  "Deceased",
  "On Mission",
];

const STATUS_COLORS = {
  "Active":      "bg-green-600",
  "Inactive":    "bg-slate-500",
  "On Leave":    "bg-orange-500",
  "Blacklisted": "bg-red-700",
  "Deceased":    "bg-gray-700",
  "On Mission":  "bg-blue-600",
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    empfirstname: "",
    emplastname: "",
    empgender: "Male",
    empdateofbirth: "",
    empemail: "",
    emptelephone: "",
    empaddress: "",
    emphiredate: "",
    empstatus: "Active",
    department_id: "",
    position_id: "",
  });

  useEffect(() => {
    loadEmployees();
    loadDepartments();
    loadPositions();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.get("/employees");
      setEmployees(res.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const loadPositions = async () => {
    try {
      const res = await api.get("/positions");
      setPositions(res.data);
    } catch (error) {
      console.error("Error fetching positions:", error);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const clearForm = () => {
    setEditingId(null);
    setForm({
      empfirstname: "",
      emplastname: "",
      empgender: "Male",
      empdateofbirth: "",
      empemail: "",
      emptelephone: "",
      empaddress: "",
      emphiredate: "",
      empstatus: "Active",
      department_id: "",
      position_id: "",
    });
  };

  const saveEmployee = async (e) => {
    e.preventDefault();

    const sanitizedForm = {
      ...form,
      department_id: form.department_id === "" ? null : Number(form.department_id),
      position_id: form.position_id === "" ? null : Number(form.position_id),
    };

    try {
      if (editingId) {
        await api.put(`/employees/${editingId}`, sanitizedForm);
        alert("Employee Updated Successfully");
      } else {
        await api.post("/employees", sanitizedForm);
        alert("Employee Added Successfully");
      }
      clearForm();
      loadEmployees();
    } catch (error) {
      console.error("Form transmission failed:", error);
      alert(error.response?.data?.message || "Operation Failed");
    }
  };

  const editEmployee = (employee) => {
    setEditingId(employee.employee_id);
    setForm({
      empfirstname:   employee.empfirstname || "",
      emplastname:    employee.emplastname || "",
      empgender:      employee.empgender || "Male",
      empdateofbirth: employee.empdateofbirth?.split("T")[0] || "",
      empemail:       employee.empemail || "",
      emptelephone:   employee.emptelephone || "",
      empaddress:     employee.empaddress || "",
      emphiredate:    employee.emphiredate?.split("T")[0] || "",
      empstatus:      employee.empstatus || "Active",
      department_id:  employee.department_id || "",
      position_id:    employee.position_id || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Delete this employee?")) return;
    try {
      await api.delete(`/employees/${id}`);
      loadEmployees();
    } catch (error) {
      console.error("Deletion query dropped:", error);
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const text = `
      ${employee.empfirstname}
      ${employee.emplastname}
      ${employee.empemail}
      ${employee.departmentname || ""}
      ${employee.posname || ""}
      ${employee.empstatus || ""}
    `.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="bg-white p-6 rounded-xl shadow mb-6">
            <div className="flex items-center gap-3">
              <Users size={35} className="text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold">Employees</h1>
                <p className="text-slate-500">Manage Employee Records</p>
              </div>
            </div>
          </div>

          {/* FORM */}
          <div className="bg-white p-6 rounded-xl shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? "Update Employee" : "Add Employee"}
            </h2>

            <form
              onSubmit={saveEmployee}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">First Name</label>
                <input
                  type="text"
                  name="empfirstname"
                  placeholder="First Name"
                  value={form.empfirstname}
                  onChange={handleChange}
                  className="border p-3 rounded"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Last Name</label>
                <input
                  type="text"
                  name="emplastname"
                  placeholder="Last Name"
                  value={form.emplastname}
                  onChange={handleChange}
                  className="border p-3 rounded"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Gender</label>
                <select
                  name="empgender"
                  value={form.empgender}
                  onChange={handleChange}
                  className="border p-3 rounded"
                >
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>

              {/* DATE OF BIRTH FIELD WITH LABEL */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-700">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="empdateofbirth"
                  value={form.empdateofbirth}
                  onChange={handleChange}
                  className="border p-3 rounded bg-slate-50"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Email Address</label>
                <input
                  type="email"
                  name="empemail"
                  placeholder="Email"
                  value={form.empemail}
                  onChange={handleChange}
                  className="border p-3 rounded"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Telephone Number</label>
                <input
                  type="text"
                  name="emptelephone"
                  placeholder="Telephone"
                  value={form.emptelephone}
                  onChange={handleChange}
                  className="border p-3 rounded"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Physical Address</label>
                <input
                  type="text"
                  name="empaddress"
                  placeholder="Address"
                  value={form.empaddress}
                  onChange={handleChange}
                  className="border p-3 rounded"
                  required
                />
              </div>

              {/* HIRE DATE FIELD WITH LABEL */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-700">
                  Official Hire Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="emphiredate"
                  value={form.emphiredate}
                  onChange={handleChange}
                  className="border p-3 rounded bg-slate-50"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Employment Status</label>
                <select
                  name="empstatus"
                  value={form.empstatus}
                  onChange={handleChange}
                  className="border p-3 rounded"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Assigned Department</label>
                <select
                  name="department_id"
                  value={form.department_id}
                  onChange={handleChange}
                  className="border p-3 rounded"
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.department_id} value={dept.department_id}>
                      {dept.departmentname}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Job Position Role</label>
                <select
                  name="position_id"
                  value={form.position_id}
                  onChange={handleChange}
                  className="border p-3 rounded"
                >
                  <option value="">Select Position</option>
                  {positions.map((position) => (
                    <option key={position.position_id} value={position.position_id}>
                      {position.posname}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 items-end pt-6 md:pt-0">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-5 py-3 rounded flex items-center gap-2 justify-center flex-1 font-semibold"
                >
                  <Plus size={18} />
                  {editingId ? "Update" : "Save"}
                </button>

                <button
                  type="button"
                  onClick={clearForm}
                  className="bg-slate-600 text-white px-5 py-3 rounded font-semibold"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          {/* SEARCH */}
          <div className="bg-white p-4 rounded-xl shadow mb-6">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, department, position or status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border p-3 pl-10 rounded"
              />
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Gender</th>
                  {/* Added Date of Birth Header */}
                  <th className="p-3 text-left whitespace-nowrap">Date of Birth</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Phone</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Position</th>
                  {/* Added Hire Date Header */}
                  <th className="p-3 text-left whitespace-nowrap">Hire Date</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.employee_id} className="border-b hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-800">
                      {employee.empfirstname} {employee.emplastname}
                    </td>
                    <td className="p-3">{employee.empgender}</td>
                    
                    {/* Added Date of Birth Data */}
                    <td className="p-3 text-slate-600 font-medium">
                      {employee.empdateofbirth ? new Date(employee.empdateofbirth).toLocaleDateString() : "-"}
                    </td>

                    <td className="p-3">{employee.empemail}</td>
                    <td className="p-3">{employee.emptelephone}</td>
                    <td className="p-3">{employee.departmentname || "-"}</td>
                    <td className="p-3">{employee.posname || "-"}</td>

                    {/* Added Hire Date Data */}
                    <td className="p-3 text-slate-600 font-medium">
                      {employee.emphiredate ? new Date(employee.emphiredate).toLocaleDateString() : "-"}
                    </td>

                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded text-white text-sm font-medium whitespace-nowrap ${
                          STATUS_COLORS[employee.empstatus] || "bg-slate-400"
                        }`}
                      >
                        {employee.empstatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editEmployee(employee)}
                          className="bg-yellow-500 hover:bg-yellow-600 transition-colors text-white p-2 rounded"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteEmployee(employee.employee_id)}
                          className="bg-red-600 hover:bg-red-700 transition-colors text-white p-2 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    {/* Updated colSpan from 8 to 10 to match the new columns */}
                    <td colSpan="10" className="text-center p-8 text-slate-400">
                      No employees found.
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

export default Employees;