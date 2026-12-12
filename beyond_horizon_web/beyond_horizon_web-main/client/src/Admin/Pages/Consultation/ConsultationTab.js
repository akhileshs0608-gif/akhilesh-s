import React, { useEffect, useState } from "react";
import Header from "../../Layout/Header";
import SideBar from "../../Layout/Sidebar";
import { Plus, Trash2, Edit, CalendarDays, UserCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { SERVER_URL } from "../../../config/config";
import AddConsultantModal from "./AddConsultantModal";
import AddSlotModal from "./AddSlotModal";
import Consultation_Tracking from "./Consultate_Tracking";


const ConsultationTab = () => {
  const [tab, setTab] = useState("consultants");
  const [consultants, setConsultants] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showConsultantModal, setShowConsultantModal] = useState(false);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [editConsultant, setEditConsultant] = useState(null);

  // ========= FILTERING STATES =========
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("DESC");
  const [filtersChanged, setFiltersChanged] = useState(false);
  // ================== FETCH FUNCTIONS ==================
  const buildQueryParams = () => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (category) params.append("category", category);
    if (status) params.append("status", status);
    if (sortBy) params.append("sortBy", sortBy);
    if (order) params.append("order", order);
    return params.toString();
  };

  const fetchConsultants = async () => {
    setLoading(true);
    try {
      const query = buildQueryParams();
      const res = await fetch(`${SERVER_URL}/api/admin/getConsultants?${query}`);
      const data = await res.json();
      if (data.success) setConsultants(data.data);
      else toast.error(data.message || "Failed to load consultants");
    } catch {
      toast.error("Error loading consultants");
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const query = buildQueryParams();
      const res = await fetch(`${SERVER_URL}/api/admin/getAllAppointments?${query}`);
      const data = await res.json();
      if (data.success) setAppointments(data.data);
      else toast.error(data.message || "Failed to load appointments");
    } catch {
      toast.error("Error loading appointments");
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const query = buildQueryParams();
      const res = await fetch(`${SERVER_URL}/api/admin/getAllSlots?${query}`);
      const data = await res.json();
      if (data.success) setSlots(data.data);
      else toast.error(data.message || "Failed to load slots");
    } catch {
      toast.error("Error loading slots");
    } finally {
      setLoading(false);
    }
  };

  // 🔄 Auto-fetch when tab or filters are clicked (not while typing)
  useEffect(() => {
    if (!filtersChanged) return;
    if (tab === "consultants") fetchConsultants();
    else if (tab === "appointments") fetchAppointments();
    else if (tab === "slots") fetchSlots();
    setFiltersChanged(false); // reset after fetch
  }, [filtersChanged]);

  // 🧭 When tab changes, fetch fresh data
  useEffect(() => {
    if (tab === "consultants") fetchConsultants();
    else if (tab === "appointments") fetchAppointments();
    else if (tab === "slots") fetchSlots();
    }, [tab, category, status, sortBy, order]);

// 🧭 Reset all filters when tab changes
useEffect(() => {
  setSearch("");
  setCategory("");
  setStatus("");
  setSortBy("created_at");
  setOrder("DESC");
  setFiltersChanged(false);
}, [tab]);

  // ================== DELETE CONSULTANT ==================
  const handleDeleteConsultant = async (id) => {
    if (!window.confirm("Are you sure you want to delete this consultant?")) return;
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/deleteConsultant/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Consultant deleted successfully");
        fetchConsultants();
      } else toast.error("Failed to delete consultant");
    } catch {
      toast.error("Error deleting consultant");
    }
  };
   // ================== EDIT CONSULTANT ==================
  const handleEditConsultant = async (id) => {
    if (!window.confirm("Are you sure you want to Edit this consultant?")) return;
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/updateConsultant/${id}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Consultant Updated successfully");
        fetchConsultants();
      } else toast.error("Failed to Update consultant");
    } catch(e) {
      toast.error("Error Updating consultant");
      console.log("Error Updating consultant",e);
    }
  };

  // ================== COMPONENTS ==================
  const TabButton = ({ value, icon: Icon, label }) => (
    <button
      onClick={() => setTab(value)}
      className={`flex items-center justify-center gap-2 py-2.5 px-3 font-semibold transition-all rounded-lg
      ${tab === value
          ? "!bg-white !text-[#0D4A8D] shadow-md scale-[1.03]" // strong override + subtle pop
          : "text-white hover:bg-white/10 hover:scale-[1.02]"
        }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );



  const SectionCard = ({ title, action, children }) => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="flex justify-between items-center bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white p-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action && <div>{action}</div>}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );

  const Table = ({ headers, rows }) => (
    <div className="overflow-x-auto">
      <table className="w-full border text-sm">
        <thead className="bg-gray-100 text-[#0D4A8D] font-medium">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="text-left p-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows?.length > 0 ? (
            rows
          ) : (
            <tr>
              <td colSpan={headers.length} className="p-4 text-center text-gray-500">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  // ================== RENDER ==================
  return (
    <>
      <Header />
      <div className="d-lg-flex view-content min-h-screen">
        <SideBar />

        <div className="flex-1 p-6 bg-[#f8fafc] rounded-2xl overflow-y-auto">
          <div className="grid grid-cols-3 bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] rounded-lg mb-6 shadow-md overflow-hidden p-1">
            <TabButton value="consultants" icon={UserCircle} label="Consultants" />
            <TabButton value="appointments" icon={CalendarDays} label="Appointments" />
            <TabButton value="slots" icon={CalendarDays} label="Slots" />
          </div>


          {/* Consultants */}
          {tab === "consultants" && (
            <SectionCard
              title="Consultants"
              action={
                <button
                  className="flex items-center bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
                  onClick={() => {
                    setEditConsultant(null);
                    setShowConsultantModal(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Consultant
                </button>
              }
            >
              {/* 🔍 Filters */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <form
    onSubmit={(e) => {
      e.preventDefault();
      setFiltersChanged(true);
    }}
    className="flex flex-col sm:flex-row gap-3 items-center mb-4"
  >
    <input
      type="text"
      placeholder="Search by name, email, or category..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
    />
    <button
      type="submit"
      className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
    >
      Search
    </button>
  </form>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-40 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="">All Categories</option>
                  <option value="Therapist">Therapist</option>
                  <option value="Psychologist">Psychologist</option>
                  <option value="Nutritionist">Nutritionist</option>
                </select>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-36 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-44 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="created_at">Sort by Created Date</option>
                  <option value="full_name">Sort by Name</option>
                  <option value="category">Sort by Category</option>
                  <option value="email">Sort by Email</option>
                </select>

                <button
                  onClick={() => setOrder(order === "ASC" ? "DESC" : "ASC")}
                  className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
                >
                  {order === "ASC" ? "Ascending" : "Descending"}
                </button>
              </div>

              {/* 📋 Table */}
              {loading ? (
                <p className="text-center text-gray-500 py-6">Loading consultants...</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                  <Table
                    headers={["Name", "Email", "Category", "Status", "Actions"]}
                    rows={consultants.map((c) => (
                      <tr key={c.consultant_id} className="border-b hover:bg-gray-50 transition">
                        <td className="p-3 font-medium text-gray-800">{c.full_name}</td>
                        <td className="p-3 text-gray-600">{c.email}</td>
                        <td className="p-3 text-gray-600">{c.category}</td>
                        <td className="p-3 capitalize">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${c.status === "active"
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-600"
                              }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="p-3 flex gap-2">
                          <button
                          onClick={()=>{
                            setEditConsultant(c)
                    setShowConsultantModal(true)
                          }
                          }
                           className="border border-[#0D4A8D] text-[#0D4A8D] p-1.5 rounded hover:bg-[#0D4A8D]/10 transition">
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteConsultant(c.consultant_id)}
                            className="border border-red-500 text-red-500 p-1.5 rounded hover:bg-red-50 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  />
                </div>
              )}
            </SectionCard>
          )}

          {/* Appointments */}
          {tab === "appointments" && (
           
            <SectionCard title="Appointments">
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                 <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
                  <input
                    type="text"
                    placeholder="Search by name, email, or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                  />
                  <button
                    onClick={() => setFiltersChanged(true)} // 👈 triggers fetch
                    className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
                  >
                    Search
                  </button>
                </div>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-40 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="">All Status</option>
                  <option value="available">Available</option>
                  <option value="booked">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              {loading ? (
                <p className="text-center text-gray-500 py-6">Loading appointments...</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                  <Table
                    headers={["User", "Consultant", "Category", "Date", "Time", "Status"]}
                    rows={appointments.map((a) => (
                      <tr key={a.appointment_id} className="border-b hover:bg-gray-50 transition">
                        <td className="p-3 font-medium text-gray-800">{a.user_name}</td>
                        <td className="p-3 text-gray-600">{a.consultant_name}</td>
                        <td className="p-3 text-gray-600">{a.consultant_category}</td>
                        <td className="p-3 text-gray-600">{a.appointment_date}</td>
                        <td className="p-3 text-gray-600">{a.appointment_time}</td>
                        <td className="p-3 capitalize">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${a.status === "confirmed"
                                ? "bg-green-100 text-green-600"
                                : a.status === "pending"
                                  ? "bg-yellow-100 text-yellow-600"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                          >
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  />
                </div>
              )}
            </SectionCard>
          )}

          {/* Slots */}
          {tab === "slots" && (
            <SectionCard
              title="Available Slots"
              action={
                <button
                  className="flex items-center bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
                  onClick={() => {
                    setEditConsultant(null);
                    setShowSlotModal(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Slot
                </button>
              }
            >
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
                  <input
                    type="text"
                    placeholder="Search by name, email, or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                  />
                  <button
                    onClick={() => setFiltersChanged(true)} // 👈 triggers fetch
                    className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
                  >
                    Search
                  </button>
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-44 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="">All Categories</option>
                  <option value="Therapist">Therapist</option>
                  <option value="Psychologist">Psychologist</option>
                  <option value="Nutritionist">Nutritionist</option>
                </select>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-36 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="">All Status</option>
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                </select>
                 <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-44 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
                >
                  <option value="created_at">Sort by Created Date</option>
                  <option value="full_name">Sort by Name</option>
                  <option value="category">Sort by Category</option>
                  <option value="email">Sort by Email</option>
                </select>
              </div>

              {loading ? (
                <p className="text-center text-gray-500 py-6">Loading slots...</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                  <Table
                    headers={["Consultant", "Category", "Date", "Start", "End", "Status"]}
                    rows={slots?.map((s) => (
                      <tr key={s.id} className="border-b hover:bg-gray-50 transition">
                        <td className="p-3 font-medium text-gray-800">{s.consultant_name}</td>
                        <td className="p-3 text-gray-600">{s.consultant_category}</td>
                        <td className="p-3 text-gray-600">{s.slot_date}</td>
                        <td className="p-3 text-gray-600">{s.start_time}</td>
                        <td className="p-3 text-gray-600">{s.end_time}</td>
                        <td className="p-3 capitalize">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${s.status === "available"
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-600"
                              }`}
                          >
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  />
                </div>
              )}
            </SectionCard>
          )}

        </div>
      </div>

      {/* Modals */}
      <AddConsultantModal
        isOpen={showConsultantModal}
        onClose={() => setShowConsultantModal(false)}
        onSuccess={fetchConsultants}
        editData={editConsultant}
      />

      <AddSlotModal
        isOpen={showSlotModal}
        onClose={() => setShowSlotModal(false)}
        onSuccess={fetchSlots}
      />

    </>
  );
};

export default ConsultationTab;
