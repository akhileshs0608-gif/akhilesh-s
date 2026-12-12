import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../../config/config";
import DashboardLayout from "../../Dashboard/UserDashboard/DashboardLayout";
import SideBar from "../Layout/Sidebar";
import Header from "../Layout/Header";

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [message, setMessage] = useState({ text: "", type: "" });

    const [form, setForm] = useState({
        code: "",
        type: "coupon",
        discount_percent: "",
        max_uses: "",
        status: "active",
    });

    const showMessage = (text, type = "success") => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    };

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${SERVER_URL}/api/admin/coupons`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` },
            });
            setCoupons(res.data.data || []);
        } catch {
            showMessage("Failed to fetch coupons", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleSubmit = async () => {
        if (!form.code || !form.discount_percent || !form.max_uses) {
            showMessage("Please fill all required fields", "error");
            return;
        }

        try {
            const url = editData
                ? `${SERVER_URL}/api/admin/edit-coupon/${editData.id}`
                : `${SERVER_URL}/api/admin/create-coupon`;
            const method = editData ? "put" : "post";

            await axios[method](url, form, {
                headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` },
            });

            showMessage(`Coupon ${editData ? "updated" : "created"} successfully`, "success");
            setModalOpen(false);
            fetchCoupons();
        } catch {
            showMessage("Something went wrong", "error");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this coupon?")) return;
        try {
            await axios.delete(`${SERVER_URL}/api/admin/coupons/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` },
            });
            showMessage("Coupon deleted successfully", "success");
            fetchCoupons();
        } catch {
            showMessage("Failed to delete coupon", "error");
        }
    };

    const openModal = (data = null) => {
        setEditData(data);
        setForm(
            data || {
                code: "",
                type: "coupon",
                discount_percent: "",
                max_uses: "",
                status: "active",
            }
        );
        setModalOpen(true);
    };

    return (

        <div className="min-h-screen bg-[#edf3ff]">
  {/* Header */}
  <Header />

  {/* Layout wrapper */}
  <div className="flex">
    {/* Sidebar (fixed width) */}
    <div className="w-64 hidden md:block">
      <SideBar />
    </div>

    {/* Main Content */}
    <div className="flex-1 px-4 sm:px-8 py-6">
      {/* ✅ Message Alert */}
      {message.text && (
        <div
          className={`mb-4 p-3 text-sm rounded-lg transition-all ${
            message.type === "success"
              ? "bg-green-100 text-green-700 border border-green-200"
              : "bg-red-100 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-sm font-semibold text-gray-800">
          🎟 Coupon & Referral Management
        </h1>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Add Coupon
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse h-10 bg-gray-100 rounded"></div>
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No coupons created yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border text-sm text-left text-gray-600">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3">Code</th>
                <th className="p-3">Type</th>
                <th className="p-3">Discount (%)</th>
                <th className="p-3">Usage</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr
                  key={c.id}
                  className="border-t hover:bg-gray-50 transition-colors"
                >
                  <td className="p-3 font-medium">{c.code}</td>
                  <td className="p-3 capitalize">{c.type}</td>
                  <td className="p-3">{c.discount_percent}%</td>
                  <td className="p-3">
                    {c.used_count}/{c.max_uses}
                  </td>
                  <td
                    className={`p-3 font-medium ${
                      c.status === "active"
                        ? "text-green-600"
                        : "text-gray-500"
                    }`}
                  >
                    {c.status}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => openModal(c)}
                      className="border px-3 py-1 rounded-lg hover:bg-gray-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="border px-3 py-1 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ✅ Modal */}
     {modalOpen && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
      <h2 className="text-lg font-semibold mb-4">
        {editData ? "Edit Coupon" : "Add New Coupon"}
      </h2>

      <div className="space-y-4">
        {/* Coupon Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Code
          </label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 mt-1"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="Enter coupon code"
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Type
          </label>
          <select
            className="w-full border rounded-lg px-3 py-2 mt-1"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="coupon">Coupon</option>
            <option value="referral">Referral</option>
          </select>
        </div>

        {/* ✅ Show Referral Link when "Referral" type selected */}
        {form.type === "referral" && form.code && (
          <div className="bg-gray-50 border rounded-lg p-3 flex items-center justify-between">
            <span className="text-sm text-gray-700 break-all">
              https://www.bhcl.ae/Register?coupon={form.code}
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  `https://www.bhcl.ae/Register?coupon=${form.code}`
                );
                alert("Referral link copied!");
              }}
              className="ml-3 px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Copy
            </button>
          </div>
        )}

        {/* Discount */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Discount (%)
          </label>
          <input
            type="number"
            className="w-full border rounded-lg px-3 py-2 mt-1"
            value={form.discount_percent}
            onChange={(e) =>
              setForm({ ...form, discount_percent: e.target.value })
            }
          />
        </div>

        {/* Max Users */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Max Users
          </label>
          <input
            type="number"
            className="w-full border rounded-lg px-3 py-2 mt-1"
            value={form.max_uses}
            onChange={(e) =>
              setForm({ ...form, max_uses: e.target.value })
            }
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            className="w-full border rounded-lg px-3 py-2 mt-1"
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value })
            }
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Modal Buttons */}
      <div className="flex justify-end mt-6 space-x-2">
        <button
          className="px-4 py-2 border rounded-lg hover:bg-gray-100"
          onClick={() => setModalOpen(false)}
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {editData ? "Update" : "Create"}
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  </div>
</div>


    );
};

export default AdminCoupons;
