import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { SERVER_URL } from '../../../config/config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faSort, faSortUp, faSortDown } from '@fortawesome/free-solid-svg-icons';
import Header from '../../Layout/Header';
import SideBar from '../../Layout/Sidebar';
import '../../../index.css';

export default function AdminConsultations() {
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('DESC');
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    // Fetch consultations from API
    const fetchConsultations = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${SERVER_URL}/api/admin/consultations`, {
                params: {
                    page: currentPage,
                    limit: rowsPerPage,
                    search,
                    sortBy,
                    sortOrder,
                },
            });

            if (response.data.success) {
                setData(response.data.data);
                setTotalPages(response.data.pagination.totalPages);
            }
        } catch (err) {
            console.error('Error fetching consultations:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch whenever dependencies change
    useEffect(() => {
        fetchConsultations();
    }, [currentPage, rowsPerPage, search, sortBy, sortOrder]);

    // Toggle sort order on column click
    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
        } else {
            setSortBy(column);
            setSortOrder('ASC');
        }
    };

    // Pagination handlers
    const handlePrev = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const handleNext = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    // Format date
    const formatDate = (isoDate) => {
        const date = new Date(isoDate);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'long' });
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    };

    // Render sorting icons
    const renderSortIcon = (column) => {
        if (sortBy !== column) {
            return <FontAwesomeIcon icon={faSort} className="ms-1 text-muted" />;
        }
        return sortOrder === 'ASC'
            ? <FontAwesomeIcon icon={faSortUp} className="ms-1 text-primary" />
            : <FontAwesomeIcon icon={faSortDown} className="ms-1 text-primary" />;
    };

    return (
        <div className="d-flex flex-column w-100" style={{ width: "100%" }}>
                <div className="Admin-content w-100 py-4 px-10 ">
                    <h2 className="cs_section_title cs_semibold fs-5 mb-3">Consultation Submissions</h2>

                    {/* Search Bar */}
                    <div className="mb-3 d-flex justify-content-between align-items-center">
                        <input
                            type="text"
                            className="form-control w-50"
                            placeholder="Search by name, email, phone, message..."
                            value={search}
                            onChange={(e) => {
                                setCurrentPage(1);
                                setSearch(e.target.value);
                            }}
                        />

                        {/* Rows per page filter */}
                        <select
                            className="form-select w-auto"
                            value={rowsPerPage}
                            onChange={(e) => {
                                setCurrentPage(1);
                                setRowsPerPage(Number(e.target.value));
                            }}
                        >
                            <option value={5}>5</option>
                            <option value={6}>6</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                        </select>
                    </div>

                    {/* Table */}
                  <div className="table-responsive" style={{ maxHeight: "70vh" }}>

                        <table className="text-center align-middle table table-bordered">
                            <thead>
                                <tr>
                                    <th onClick={() => handleSort('Name')} style={{ cursor: 'pointer' }}>
                                        Name {renderSortIcon('Name')}
                                    </th>
                                    <th onClick={() => handleSort('Email')} style={{ cursor: 'pointer' }}>
                                        Email {renderSortIcon('Email')}
                                    </th>
                                    <th onClick={() => handleSort('Phonenumber')} style={{ cursor: 'pointer' }}>
                                        Phone {renderSortIcon('Phonenumber')}
                                    </th>
                                    <th onClick={() => handleSort('Country')} style={{ cursor: 'pointer' }}>
                                        Country {renderSortIcon('Country')}
                                    </th>
                                    <th onClick={() => handleSort('Health')} style={{ cursor: 'pointer' }}>
                                        Health {renderSortIcon('Health')}
                                    </th>
                                    <th onClick={() => handleSort('Mode')} style={{ cursor: 'pointer' }}>
                                        Mode {renderSortIcon('Mode')}
                                    </th>
                                    <th>Message</th>
                                    <th onClick={() => handleSort('created_at')} style={{ cursor: 'pointer' }}>
                                        Date {renderSortIcon('created_at')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white" style={{ color: 'rgba(0,0,0,0.7)', boxShadow: '0px 0px 4px rgba(0,0,0,0.3)' }}>
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">Loading...</td>
                                    </tr>
                                ) : data.length > 0 ? (
                                    data.map((item) => (
                                        <tr key={item.id} className="border-bottom">
                                            <td>{item.Name}</td>
                                            <td>{item.Email}</td>
                                            <td>{item.Phonenumber}</td>
                                            <td>{item.Country}</td>
                                            <td>{item.Health}</td>
                                            <td>{item.Mode}</td>
                                            <td>{item.Message}</td>
                                            <td>{formatDate(item.created_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">No consultations found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="d-flex justify-content-between align-items-center mt-3">
                        <button
                            onClick={handlePrev}
                            className="btn btn-outline-primary"
                            disabled={currentPage === 1}
                        >
                            <FontAwesomeIcon icon={faChevronLeft} />
                        </button>
                        <span style={{ color: 'rgba(0,0,0,0.7)' }}>
                            Page {currentPage} of {totalPages || 1}
                        </span>
                        <button
                            onClick={handleNext}
                            className="btn btn-outline-primary"
                            disabled={currentPage === totalPages || totalPages === 0}
                        >
                            <FontAwesomeIcon icon={faChevronRight} />
                        </button>
                    </div>
                </div>
          
        </div>
    );
}
