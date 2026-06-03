import { useEffect, useState } from "react";
import {
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../services/api";

function Positions() {
  const [positions, setPositions] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [editingId, setEditingId] =
    useState(null);

  const [form, setForm] = useState({
    posname: "",
    requiredqualification: "",
  });

  useEffect(() => {
    loadPositions();
  }, []);

  const loadPositions = async () => {
    const res = await api.get("/positions");
    setPositions(res.data);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };

  const savePosition = async (e) => {
    e.preventDefault();

    if (editingId) {
      await api.put(
        `/positions/${editingId}`,
        form
      );
    } else {
      await api.post(
        "/positions",
        form
      );
    }

    clearForm();
    loadPositions();
  };

  const editPosition = (position) => {
    setEditingId(
      position.position_id
    );

    setForm({
      posname:
        position.posname,
      requiredqualification:
        position.requiredqualification,
    });
  };

  const deletePosition =
    async (id) => {
      if (
        !window.confirm(
          "Delete Position?"
        )
      )
        return;

      await api.delete(
        `/positions/${id}`
      );

      loadPositions();
    };

  const clearForm = () => {
    setEditingId(null);

    setForm({
      posname: "",
      requiredqualification:
        "",
    });
  };

  const filteredPositions =
    positions.filter((position) =>
      `${position.posname}
       ${position.requiredqualification}`
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-100 p-4 md:p-8">

        <div className="max-w-7xl mx-auto">

          <div className="bg-white p-6 rounded-xl shadow mb-6">

            <div className="flex items-center gap-3">

              <Briefcase
                size={35}
                className="text-blue-600"
              />

              <h1 className="text-3xl font-bold">
                Positions
              </h1>

            </div>

          </div>

          <div className="bg-white p-6 rounded-xl shadow mb-6">

            <form
              onSubmit={savePosition}
              className="grid md:grid-cols-3 gap-4"
            >

              <input
                type="text"
                name="posname"
                placeholder="Position Name"
                value={form.posname}
                onChange={handleChange}
                className="border p-3 rounded"
                required
              />

              <input
                type="text"
                name="requiredqualification"
                placeholder="Required Qualification"
                value={
                  form.requiredqualification
                }
                onChange={handleChange}
                className="border p-3 rounded"
                required
              />

              <button
                className="bg-blue-600 text-white rounded p-3 flex justify-center items-center gap-2"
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
                placeholder="Search Position..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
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
                    Position
                  </th>

                  <th className="p-3">
                    Qualification
                  </th>

                  <th className="p-3">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody>

                {filteredPositions.map(
                  (position) => (
                    <tr
                      key={
                        position.position_id
                      }
                      className="border-b"
                    >
                      <td className="p-3">
                        {
                          position.posname
                        }
                      </td>

                      <td className="p-3">
                        {
                          position.requiredqualification
                        }
                      </td>

                      <td className="p-3">

                        <div className="flex gap-2">

                          <button
                            onClick={() =>
                              editPosition(
                                position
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
                              deletePosition(
                                position.position_id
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

export default Positions;