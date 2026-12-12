import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

const UserDetails = ({ selectedUser,handleRefresh }) => {
    const { kit_number } = useParams();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editableKit, setEditableKit] = useState("");
    const [editableWhatsapp, setEditableWhatsapp] = useState("");

    const fetchUserDetails = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const res = await axios.get(
                `${SERVER_URL}/api/admin/get-users-by-id?email=${selectedUser?.email}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success && res.data.data.length > 0) {
                const userData = res.data.data[0];
                setUser(userData);
                setEditableKit(userData.kit_number || "");
                setEditableWhatsapp(userData.whatsapp_number || "");
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error("Error fetching user details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveChanges = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const res = await axios.put(
                `${SERVER_URL}/api/admin/edit-user-details`,
                {
                    id: user.id,
                    kit_number: editableKit,
                    whatsapp_number: editableWhatsapp,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                toast.success("User details updated successfully!");
                // Refresh user data
                fetchUserDetails();
                handleRefresh()
            } else {
                toast.error(res.data.message || "Update failed.");
            }
        } catch (error) {
            console.error("Error updating user:", error);
            toast.error("Failed to update user details.");
        }
    };

    useEffect(() => {
        fetchUserDetails();
    }, [kit_number]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <p className="text-lg font-medium text-gray-600">Loading...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex justify-center items-center">
                <p className="text-lg font-medium text-black mt-8">User not found.</p>
            </div>
        );
    }

    return (
        <div className="bg-[#edf3ff] py-6 px-4 sm:px-8">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <UserInfo label="Full Name" value={user.full_name} />
                    <UserInfo label="Email" value={user.email} />
                    <UserInfo label="Phone" value={user.phone} />
                    <UserInfo label="Referral code" value={user.referral_code} />

                    {/* Editable WhatsApp Number */}
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-500">WhatsApp Number</span>
                        <input
                            type="text"
                            value={editableWhatsapp}
                            onChange={(e) => setEditableWhatsapp(e.target.value)}
                            className="text-base font-medium text-gray-800 border border-gray-300 rounded-md px-2 py-1 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <UserInfo label="Country" value={user.country} />
                    <UserInfo label="State" value={user.state} />
                    <UserInfo
                        label="Birth Date"
                        value={user.birth_date ? new Date(user.birth_date).toLocaleDateString() : "N/A"}
                    />

                    {/* Editable Kit Number */}
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-500">Kit Number</span>
                        <input
                            type="text"
                            value={editableKit}
                            onChange={(e) => setEditableKit(e.target.value)}
                            className="text-base font-medium text-gray-800 border border-gray-300 rounded-md px-2 py-1 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <UserInfo
                        label="Created At"
                        value={new Date(user.created_at).toLocaleString()}
                    />
                </div>

                {/* Save Button */}
                <div className="flex justify-end mt-8">
                    <button
                        onClick={handleSaveChanges}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-200"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

const UserInfo = ({ label, value }) => (
    <div className="flex flex-col">
        <span className="text-sm font-semibold text-gray-500">{label}</span>
        <span className="text-base font-medium text-gray-800">
            {value || "N/A"}
        </span>
    </div>
);

export default UserDetails;
