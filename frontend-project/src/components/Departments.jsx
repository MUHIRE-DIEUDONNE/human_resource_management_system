import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../services/api";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [departmentname, setDepartmentname] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    const res = await api.get("/departments");
    setDepartments(res.data);
  };

  const saveDepartment = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(
          `/departments/${editingId}`,
          { departmentname }
        );
      } else {
        await api.post("/departments", {
          departmentname,
        });
      }

      clearForm();
      loadDepartments();
    } catch (error) {
      console.log(error);
    }
  };

  const editDepartment = (dept) => {
    setEditingId(dept.department_id);
    setDepartmentname(dept.departmentname);
  };

  const deleteDepartment = async (id) => {
    if (!window.confirm("Delete department?"))
      return;

    await api.delete(`/departments/${id}`);
    loadDepartments();
  };

  const clearForm = () => {
    setDepartmentname("");
    setEditingId(null);
  };

  const filteredDepartments =
    departments.filter((d) =>
      d.departmentname
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-100 p-4 md:p-8">

        <div className="max-w-6xl mx-auto">

          <div className="bg-white p-6 rounded-xl shadow mb-6">

            <div className="flex items-center gap-3">
              <Building2
                size={35}
                className="text-blue-600"
              />

              <h1 className="text-3xl font-bold">
                Departments
              </h1>
            </div>

          </div>

          <div className="bg-white p-6 rounded-xl shadow mb-6">

            <form
              onSubmit={saveDepartment}
              className="flex flex-col md:flex-row gap-3"
            >

              <input
                type="text"
                placeholder="Department Name"
                value={departmentname}
                onChange={(e) =>
                  setDepartmentname(
                    e.target.value
                  )
                }
                className="border p-3 rounded flex-1"
                required
              />

              <button
                className="bg-blue-600 text-white px-5 py-3 rounded flex items-center gap-2"
              >
                <Plus size={18} />

                {editingId
                  ? "Update"
                  : "Save"}
              </button>

            </form>

          </div>

          <div className="bg-white p-4 rounded-xl shadow mb-6">

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-3 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search Department..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full border p-3 pl-10 rounded"
              />

            </div>

          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">

            <table className="w-full">

              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="p-3">
                    Department Name
                  </th>
                  <th className="p-3">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {filteredDepartments.map(
                  (dept) => (
                    <tr
                      key={
                        dept.department_id
                      }
                      className="border-b"
                    >
                      <td className="p-3">
                        {
                          dept.departmentname
                        }
                      </td>

                      <td className="p-3">

                        <div className="flex gap-2">

                          <button
                            onClick={() =>
                              editDepartment(
                                dept
                              )
                            }
                            className="bg-yellow-500 text-white p-2 rounded"
                          >
                            <Pencil
                              size={16}
                            />
                          </button>

                          <button
                            onClick={() =>
                              deleteDepartment(
                                dept.department_id
                              )
                            }
                            className="bg-red-600 text-white p-2 rounded"
                          >
                            <Trash2
                              size={16}
                            />
                          </button>

                        </div>

                      </td>
                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </>
  );
}

export default Departments;