import React, { useState, useEffect } from "react";
import Header from "../Layout/Header";
import SideBar from "../Layout/Sidebar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { SERVER_URL } from "../../config/config";
import "../Style/style.css";
import UserCatogory from "./UserSections/UserCatogory";

const UserData = () => {

  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openuserreport, setOpenUserReport] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${SERVER_URL}/api/admin/users`, {
        params: {
          page: currentPage,
          limit: rowsPerPage,
          search,
          sortBy,
          sortOrder,
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      });

      setData(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error("Error fetching users:", err);
      setData([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, search, sortBy, sortOrder, rowsPerPage]);

  const emptyRows = Math.max(0, rowsPerPage - data.length);

  return (
    <div className="d-flex flex-column vh-100 custom-scroll">
      <Header />
      <div className="d-lg-flex view-content">
        <SideBar />
        <div className="Admin-content">
          {openuserreport ?
            <div>
              <UserCatogory selectedUser={selectedUser} handleRefresh={fetchData} onClose={() => setOpenUserReport(false)} />
            </div>
            :
            <div className=" w-full min-h-screen bg-[#edf3ff] p-5 text-black">
              <div className="max-w-7xl mx-auto">

                <div className="row g-2 mb-3 align-items-center">
                  <div className="col-12 col-md-4">
                    <input
                      type="text"
                      placeholder="Search by name, email, phone..."
                      className="form-control form-control-sm"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                  </div>

                  <div className="col-12 col-md-4 d-flex justify-content-center">
                    <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
                      <small className="text-dark fw-bold d-none d-md-inline">Sort by:</small>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: "auto", minWidth: "120px" }}
                        value={sortBy}
                        onChange={(e) => {
                          setSortBy(e.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="created_at">Date Created</option>
                        <option value="full_name">Full Name</option>
                        <option value="email">Email</option>
                        <option value="phone">Phone</option>
                        <option value="kit_number">Kit Number</option>
                        <option value="country">Country</option>
                        <option value="state">State</option>
                      </select>

                      <button
                        className="btn btn-sm btn-outline-light px-2"
                        onClick={() => setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"))}
                        title={`Sort ${sortOrder === "ASC" ? "Descending" : "Ascending"}`}
                      >
                        {sortOrder === "ASC" ? "↑" : "↓"}
                      </button>
                    </div>
                  </div>

                  <div className="col-12 col-md-4 d-flex justify-content-end align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-dark fw-bold d-none d-md-inline">Show:</small>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: "auto", minWidth: "70px" }}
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

                  <div className="table-responsive max-h-[500px] overflow-y-auto scroll-smooth custom-scroll">
                    <table className="custom-table  custom-scroll  text-center align-middle ">
                      <thead>
                        <tr className="text-white rounded-s-3">
                          <th className=" text-white uppercase ">Full Name</th>
                          <th className=" text-white uppercase ">Email</th>
                          <th className=" text-white uppercase ">Phone No.</th>
                          <th className=" text-white uppercase ">Kit Number</th>
                          <th className=" text-white uppercase ">Actions</th>
                        </tr>
                      </thead>
                      <tbody
                        className="bg-white rounded-s-3"
                        style={{
                          color: "rgba(0,0,0,0.7)",
                          boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
                        }}
                      >
                        {data.map((item, index) => (
                          <tr key={item.id || index} style={{ fontSize: "13px", color: "black" }} className="border-bottom rounded-s-3 custom-table border-separate border-spacing-y-5 ">
                            <td className="border-top-0">{item.full_name || "N/A"}</td>
                            <td className="border-top-0">{item.email || "N/A"}</td>
                            <td className="border-top-0">{item.phone || "N/A"}</td>
                            <td className="border-top-0">{item.kit_number || "N/A"}</td>
                            <td className="whitespace-nowrap py-2">
                              <div
                                onClick={() => { setSelectedUser(item); setOpenUserReport(true) }}
                                className="bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white text-center px-2 text-sm py-1 rounded font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                              >
                                More Detail
                              </div>
                            </td>
                          </tr>
                        ))}

                        {!loading && [...Array(emptyRows)].map((_, index) => (
                          <tr key={`empty-${index}`}>
                            <td colSpan={6} className="text-muted py-2.5">—</td>
                          </tr>
                        ))}

                        {!loading && data.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-muted py-2.5 ">
                              {search ? "No users found matching your search." : "No users found."}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="d-flex justify-content-between align-items-center my-3 ">
                    <button
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      className="w-6 h-6 d-flex justify-content-center align-items-center rounded-1 border border-white text-white "
                      disabled={currentPage === 1 || loading}
                    >
                      <FontAwesomeIcon icon={faChevronLeft} className="text-sm" />
                    </button>
                    <span style={{ color: "white", fontSize: '13px' }}>
                      Page {currentPage} of {totalPages || 1}
                      {data.length > 0 && (
                        <small className="ms-2 d-none d-md-inline">
                          (Showing {data.length} of {rowsPerPage} per page)
                        </small>
                      )}
                    </span>
                    <button
                      onClick={() => setCurrentPage((prev) => prev < totalPages ? prev + 1 : prev)}
                      className="w-6 h-6 d-flex justify-content-center align-items-center rounded-1 border border-white text-white "
                      disabled={currentPage === totalPages || totalPages === 0 || loading}
                    >
                      <FontAwesomeIcon icon={faChevronRight} className="text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  );
};

export default UserData;
