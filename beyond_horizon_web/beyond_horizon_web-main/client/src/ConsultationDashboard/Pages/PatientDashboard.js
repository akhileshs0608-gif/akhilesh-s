import React, { useState } from "react";
import DashboardLayout from "./DashboardLayout";
import PatientDetails from "./PatientDetails";
import PatientReports from "./PatientReports";
import Questionnaire from "./Questionnaire";
import Bookingkits from "./Bookingkits";
import UploadDNA from "./UploadDNA";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeftLong,
  faMagnifyingGlass,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import MyPatient from "./MyPatient";

export default function PatientDashboard() {
  const [viewDetails, setviewDetails] = useState("div1");
  const [active, setActive] = useState("div1");
  const handleActiveTab = (tab) => {
    setActive(tab);
  };

  const sampleData = [
    {
      image:
        "data:image/jpeg;base64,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",
      name: "walter white",
      last_appointment: "2024-11-10",
      age: 28,
      dob: "1996-02-15",
      gender: "Male",
    },
    {
      image:
        "data:image/jpeg;base64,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",
      name: "gus fring",
      last_appointment: "2024-11-10",
      age: 28,
      dob: "1996-02-15",
      gender: "Male",
    },
  ];

  const [transactions, setTransactions] = useState(sampleData);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [entitiesPerPage, setEntitiesPerPage] = useState(5);

  const filteredTransactions = transactions.filter((txn) =>
    Object.values(txn).some(
      (val) =>
        typeof val === "string" &&
        val.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const indexOfLastEntity = currentPage * entitiesPerPage;
  const indexOfFirstEntity = indexOfLastEntity - entitiesPerPage;
  const currentEntities = filteredTransactions.slice(
    indexOfFirstEntity,
    indexOfLastEntity
  );
  const emptyRowCount = entitiesPerPage - currentEntities.length;

  const handlePrevClick = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  const handleNextClick = () => {
    setCurrentPage((prevPage) => {
      const totalPages = Math.ceil(transactions.length / entitiesPerPage);
      return Math.min(prevPage + 1, totalPages);
    });
  };

  const handlePageClick = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleDropdownChange = (e) => {
    setEntitiesPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(transactions.length / entitiesPerPage);
  const maxPageNumbersToShow = 5;
  const startPage = Math.max(
    currentPage - Math.floor(maxPageNumbersToShow / 2),
    1
  );
  const endPage = Math.min(startPage + maxPageNumbersToShow - 1, totalPages);
  const pageNumbers = [];

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <DashboardLayout>
      <>
        {viewDetails === "div1" && (
          <MyPatient
            selectnext={() => {
              setviewDetails("div2");
            }}
          />
        )}
        {viewDetails === "div2" && (
          <div className=" p-[20px] md:flex flex-1 flex-col h-full">
            <div className="px-3 flex flex-col md:flex-row lg:items-center gap-3">
              <div className="flex justify-left">
                <FontAwesomeIcon
                  onClick={() => {
                    setviewDetails("div1");
                  }}
                  icon={faArrowLeftLong}
                  className="text-black cursor-pointer"
                />{" "}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 w-full">
                <button
                  onClick={() => handleActiveTab("div1")}
                  className={`px-3 py-2 border-radius-PD duration-500 ${
                    active === "div1"
                      ? "patient-dashboard-button"
                      : "text-black"
                  }`}
                >
                  User details
                </button>
                <button
                  onClick={() => handleActiveTab("div2")}
                  className={`px-3 py-2 border-radius-PD duration-500 ${
                    active === "div2"
                      ? "patient-dashboard-button"
                      : "text-black"
                  }`}
                >
                  Reports
                </button>
                <button
                  onClick={() => handleActiveTab("div3")}
                  className={`px-3 py-2 border-radius-PD duration-500 ${
                    active === "div3"
                      ? "patient-dashboard-button"
                      : "text-black"
                  }`}
                >
                  Questionnaire
                </button>
                <button
                  onClick={() => handleActiveTab("div4")}
                  className={`px-3 py-2 border-radius-PD duration-500 ${
                    active === "div4"
                      ? "patient-dashboard-button"
                      : "text-black"
                  }`}
                >
                  Booked Kits
                </button>
                <button
                  onClick={() => handleActiveTab("div5")}
                  className={`px-3 py-2 border-radius-PD duration-500 ${
                    active === "div5"
                      ? "patient-dashboard-button"
                      : "text-black"
                  }`}
                >
                  Upload DNA Report
                </button>
              </div>
            </div>
            {active === "div1" && <PatientDetails />}
            {active === "div2" && <PatientReports />}
            {active === "div3" && <Questionnaire />}
            {active === "div4" && <Bookingkits />}
            {active === "div5" && <UploadDNA />}
          </div>
        )}
      </>
    </DashboardLayout>
  );
}
