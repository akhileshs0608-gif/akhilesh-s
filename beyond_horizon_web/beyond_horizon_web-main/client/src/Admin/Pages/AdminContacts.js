import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { SERVER_URL } from '../../config/config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Header from '../Layout/Header';
import SideBar from '../Layout/Sidebar';

export default function AdminContact() {
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("created_at"); // FIXED: Changed from "createdAt" to "created_at"
    const [sortOrder, setSortOrder] = useState("DESC");
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [rowsPerPage, setRowsPerPage] = useState(6);

    // Fetch data from API
    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${SERVER_URL}/api/admin/contacts`, {
                params: {
                    page: currentPage,
                    limit: rowsPerPage,
                    search,
                    sortBy, // This will now send "created_at" instead of "createdAt"
                    sortOrder,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                },
            });
            console.log(res.data);
            setData(res.data.data || []);
            setTotalPages(res.data.pagination?.totalPages || 1);
        } catch (err) {
            console.error("Error fetching contacts:", err);
            setData([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, search, sortBy, sortOrder, rowsPerPage]);

    // Handle sorting with proper API values
    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
        } else {
            setSortBy(field);
            setSortOrder("ASC");
        }
        setCurrentPage(1); // Reset to first page when sorting
    };

    // Display rows
    const emptyRows = Math.max(0, rowsPerPage - data.length);

    const formatDate = (isoDate) => {
        const date = new Date(isoDate);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'long' });
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    };

    const truncateMessage = (message, maxLength = 50) => {
        if (!message) return 'N/A';
        return message.length > maxLength ? 
            message.substring(0, maxLength) + '...' : 
            message;
    };

    return (
        <div className='d-flex flex-column vh-100'>
            <Header />
            <div className='d-lg-flex view-content'>
                <SideBar />
                <div className='Admin-content'>
                <div className="w-100 min-h-screen bg-[#edf3ff] p-5 text-black">
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-8">
                            <p className="text-2xl font-semibold mb-2">Contact Submissions</p>
                            <p className="text-sm">
                                Manage and view customer contact messages and inquiries.
                            </p>
                        </div>

                        {/* Search, Sort, and Limit Controls */}
                        <div className="row g-2 mb-3 align-items-center">
                            {/* Search Input - Left */}
                            <div className="col-12 col-md-4">
                                <input
                                    type="text"
                                    placeholder="Search by name, email, phone, message..."
                                    className="form-control form-control-sm"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>

                            {/* Sort Options - Center */}
                            <div className="col-12 col-md-4 d-flex justify-content-center">
                                <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
                                    <small className="text-dark fw-bold d-none d-md-inline">Sort by:</small>
                                    <select
                                        className="form-select form-select-sm"
                                        style={{ width: 'auto', minWidth: '120px' }}
                                        value={sortBy}
                                        onChange={(e) => {
                                            setSortBy(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {/* FIXED: Changed value from "createdAt" to "created_at" */}
                                        {/* <option value="created_at">Date Created</option> */}
                                        <option value="name">Name</option>
                                        <option value="email">Email</option>
                                        <option value="mobile">Mobile</option>
                                    </select>
                                    <button
                                        className="btn btn-sm btn-outline-light px-2"
                                        onClick={() => {
                                            setSortOrder(prev => prev === "ASC" ? "DESC" : "ASC");
                                        }}
                                        title={`Sort ${sortOrder === "ASC" ? "Descending" : "Ascending"}`}
                                    >
                                        {sortOrder === "ASC" ? "↑" : "↓"}
                                    </button>
                                </div>
                            </div>

                            {/* Limit Selection - Right */}
                            <div className="col-12 col-md-4 d-flex justify-content-end align-items-center">
                                <div className="d-flex align-items-center gap-2">
                                    <small className="text-dark fw-bold d-none d-md-inline">Show:</small>
                                    <select
                                        className="form-select form-select-sm"
                                        style={{ width: 'auto', minWidth: '70px' }}
                                        value={rowsPerPage}
                                        onChange={(e) => {
                                            setRowsPerPage(parseInt(e.target.value));
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value={6}>6</option>
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                        <option value={50}>50</option>
                                        <option value={100}>100</option>
                                    </select>
                                    <small className="text-dark d-none d-md-inline">per page</small>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                background: "radial-gradient(143.43% 143.43% at -5.12% -15.4%, rgba(72, 176, 228, 0.9) 0%, rgba(12, 78, 145, 0.9) 54.62%, rgba(238, 50, 57, 0.9) 100%)",
              }}
              className="rounded-xl px-3 shadow-xl relative overflow-hidden"
                        >
                            {/* Loading indicator */}
                            {loading && (
                                <div className="text-center py-3">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            )}

                            <div className="table-responsive overflow-y-auto scroll-smooth custom-scroll">
                <table className="custom-table custom-scroll  text-center align-middle ">
                                    <thead>
                                          <tr className="text-white">
                                            <th className="text-white">Name</th>
                                            <th className="text-white">Phone</th>
                                            <th className="text-white">Email</th>
                                            <th className="text-white">Message</th>
                                            {/* <th className="text-white">Date</th> */}
                                            <th className="text-white">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody
                                        className="bg-white"
                                        style={{
                                            color: "rgba(0,0,0,0.7)",
                                            boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
                                        }}
                                    >
                                        {data.map((item, index) => (
                                            <tr key={item.id || index} className="border-bottom  border-separate border-spacing-y-5 ">
                                                <td className="border-top-0">{item.name || 'N/A'}</td>
                                                <td className="border-top-0">{item.mobile || 'N/A'}</td>
                                                <td className="border-top-0">{item.email || 'N/A'}</td>
                                                <td className="border-top-0" title={item.message}>
                                                    {truncateMessage(item.message)}
                                                </td>
                                                {/* <td className="border-top-0">
                                                    {formatDate(item.createdAt || item.created_at)}
                                                </td> */}
                                                <td className="whitespace-nowrap py-2">
                                                    <div className="d-flex gap-2 justify-content-center">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => {
                                                                // Show full message in modal or alert
                                                                alert(`Full Message from ${item.name}:\n\n${item.message}`);
                                                            }}
                                                            title="View full message"
                                                        >
                                                            View
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {!loading && [...Array(emptyRows)].map((_, index) => (
                                            <tr key={`empty-${index}`}>
                                                <td colSpan={6} className="text-muted py-2.5">
                                                    —
                                                </td>
                                            </tr>
                                        ))}

                                        {/* Show message when no data found */}
                                        {!loading && data.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="text-muted py-2.5 ">
                                                    {search ? 'No contacts found matching your search.' : 'No contacts found.'}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center my-3 ">
                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                                    }
                                    className="btn btn-outline-primary"
                                    disabled={currentPage === 1 || loading}
                                >
                                    <FontAwesomeIcon icon={faChevronLeft} />
                                </button>
                                <span style={{ color: "rgba(0,0,0,0.7)" }}>
                                    Page {currentPage} of {totalPages || 1}
                                    {data.length > 0 && (
                                        <small className="ms-2 d-none d-md-inline">
                                            (Showing {data.length} of {rowsPerPage} per page)
                                        </small>
                                    )}
                                </span>
                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            prev < totalPages ? prev + 1 : prev
                                        )
                                    }
                                    className="btn btn-outline-primary"
                                    disabled={currentPage === totalPages || totalPages === 0 || loading}
                                >
                                    <FontAwesomeIcon icon={faChevronRight} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                </div>
            </div>
        </div>
    );
}