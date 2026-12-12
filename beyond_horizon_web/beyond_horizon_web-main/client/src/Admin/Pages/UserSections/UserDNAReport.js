import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";

const UserDNAReport = ({ selectedUser }) => {

    const [quotes, setQuotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFiles, setSelectedFiles] = useState({});
    const token = localStorage.getItem("adminToken");

    useEffect(() => {
        if (selectedUser?.id) {
            fetchPaidQuotes(selectedUser.id);
        } 
    }, [selectedUser]);

    const fetchPaidQuotes = async (userId) => {
        try {
            setLoading(true);
            const res = await axios.get(`${SERVER_URL}/api/admin/get-paid-quotes`, {
                params: { user_id: userId },
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.data.success) {
                setQuotes(res.data.data);
            } else {
                toast.error(res.data.message || "Failed to fetch quotes");
            }
        } catch (error) {
            console.error("Error fetching quotes:", error);
            toast.error("Failed to fetch quotes");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e, quoteId) => {
        setSelectedFiles((prev) => ({
            ...prev,
            [quoteId]: e.target.files,
        }));
    };

    const handleUpload = async (quote) => {
        if (!selectedFiles[quote.quote_id]) {
            return toast.error("Please select a file first");
        }

        const formData = new FormData();
        formData.append("user_id", selectedUser.id);
        formData.append("kit_number", selectedUser.kit_number);
        formData.append("quote_id", quote.quote_id);

        Array.from(selectedFiles[quote.quote_id]).forEach((file) => {
            formData.append("dnaFile", file);
        });

        try {
            const res = await axios.post(`${SERVER_URL}/api/admin/upload-dna-file`, formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (res.data.success) {
                toast.success("DNA file uploaded successfully");
                setSelectedFiles((prev) => ({ ...prev, [quote.quote_id]: [] }));
                fetchPaidQuotes(selectedUser.id);
            } else {
                toast.error(res.data.message || "Failed to upload DNA file");
            }
        } catch (error) {
            console.error("Error uploading DNA file:", error);
            toast.error("Upload failed");
        }
    };
    console.log(quotes,'quotes')
    return (
        <div className="bg-white rounded-xl shadow-md p-5">
            {loading ? (
                <p className="text-gray-500">Loading paid quotes...</p>
            ) : quotes.length === 0 ? (
                <p className="text-gray-500">No paid quotes found for this user.</p>
            ) : (
                <div className="space-y-4">
                    {quotes.map((quote) => (
                        <div
                            key={quote.quote_id}
                            className="border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition"
                        >
                            <div className="flex justify-between items-center">
                                <p className="text-gray-700 font-semibold">Packages:</p>
                                <span
                                    className={`px-3 py-1 rounded-full text-xs ${quote.file_id
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {quote.file_id ? "File Uploaded" : "No File"}
                                </span>
                            </div>

                            <div className="mt-2">
                                <ul className="list-disc list-inside text-gray-600 text-sm">
                                    {quote.packages.map((pkg, index) => (
                                        <li key={index}>
                                            <span className="font-medium">{pkg.name}</span> 
                                            {/* {pkg.price} */}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-3 flex flex-col sm:flex-row gap-3">
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) => handleFileChange(e, quote.quote_id)}
                                    className="border border-gray-300 rounded-md p-2 w-full sm:w-auto"
                                />
                                <div className="bg-[#0D4A8D] rounded-lg">
                                    <button
                                        onClick={() => handleUpload(quote)}
                                        className="text-white px-6 py-2 rounded-lg text-sm"
                                    >
                                        {quote.file_id ? "Re-upload DNA Consent" : "Upload DNA Consent"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserDNAReport;
