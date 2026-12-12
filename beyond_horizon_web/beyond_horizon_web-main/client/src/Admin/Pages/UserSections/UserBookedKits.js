import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";

const UserBookedKits = ({ selectedUser }) => {
    const [kits, setKits] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("adminToken");

const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    
    try {
        // Check if date is in DD/MM/YYYY format
        if (dateString.includes('/')) {
            const parts = dateString.split('/');
            if (parts.length === 3) {
                // Convert DD/MM/YYYY to YYYY-MM-DD
                const [day, month, year] = parts;
                const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                const date = new Date(isoDate);
                
                if (isNaN(date.getTime())) {
                    console.warn("Invalid date string after conversion:", dateString);
                    return dateString; // Return original if conversion fails
                }
                
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            }
        }
        
        // Try parsing as is (for other formats)
        const date = new Date(dateString);
        
        if (isNaN(date.getTime())) {
            console.warn("Invalid date string:", dateString);
            return dateString; // Return original string
        }
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        console.error("Error formatting date:", error, dateString);
        return dateString; // Return original string on error
    }
};

    useEffect(() => {
        if (selectedUser?.id) {
            fetchBookedKits(selectedUser.id);
        }
    }, [selectedUser]);

    const fetchBookedKits = async (userId) => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${SERVER_URL}/api/admin/get-user-booked-kits`,
                {
                    params: { user_id: userId },
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            console.log(res.data)
            if (res.data.success) {
                setKits(res.data.data);
            } else {
                setKits([]);
                // toast.error(res.data.message || "No booked kits found");
            }
        } catch (error) {
            console.error("Error fetching booked kits:", error);
            toast.error("Failed to fetch booked kits");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-5">
            {loading ? (
                <p className="text-gray-500">Loading booked kits...</p>
            ) : kits.length === 0 ? (
                <p className="text-gray-500">No booked kits found for this user.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {kits.map((kit, index) => (
                        <div
                            key={index}
                            className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition"
                        >
                            <h5 className="text-lg font-bold text-[#0D4A8D]">
                                {kit.package_name || "Unnamed Kit"}
                            </h5>
                            <p className="text-sm text-gray-600 mt-1">
                                {kit.description || "No description available"}
                            </p>

                            {kit.features && kit.features.length > 0 && (
                                <ul className="list-disc ml-5 mt-2 text-sm text-gray-700">
                                    {kit.features.map((feature, i) => (
                                        <li key={i}>{feature}</li>
                                    ))}
                                </ul>
                            )}

                            <p className="mt-3 text-sm text-gray-700">
                                <span className="font-semibold">Price:</span> {kit.price || "N/A"}
                            </p>
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">DNA Status:</span> {kit.payment_status || "Unknown"}
                            </p>
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">Booked On:</span> {formatDate(kit.booked_on)}
                            </p>
                            
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserBookedKits;