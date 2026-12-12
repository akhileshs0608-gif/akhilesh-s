import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faTimes,
  faUsers,
  faCalendarCheck,
  faClipboardList,
  faEnvelope,
  faNewspaper,
  faCreditCard,
  faPills,
  faBell,
  faMoneyCheckAlt,
  faGift,
} from "@fortawesome/free-solid-svg-icons";

export default function SideBar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "UserData", label: "User Data", path: "/admin/UserData", icon: faUsers },
    { id: "bookconsultation", label: "Book Consultation", path: "/admin/consultant", icon: faCalendarCheck },
    { id: "trackconsultation", label: "Consultation Tracking", path: "/admin/consultationtrack", icon: faClipboardList },
    { id: "contacts", label: "Contacts", path: "/admin/contact", icon: faEnvelope },
    { id: "blogs", label: "Blogs", path: "/admin/blogs", icon: faNewspaper },
    { id: "TransactionHistory", label: "Transaction History", path: "/admin/TransactionHistory", icon: faCreditCard },
    { id: "Supplement", label: "Supplement", path: "/admin/supplement", icon: faPills },
    { id: "Notification", label: "Notification", path: "/admin/notification", icon: faBell },
    { id: "PaymentRequest", label: "Orders", path: "/admin/paymentrequest", icon: faMoneyCheckAlt },
    { id: "ReferralAndCoupons", label: "Referral & Coupons", path: "/admin/AdminCoupons", icon: faGift },
  ];

  return (
    <>
      {/* --- Sidebar for Desktop --- */}
      <div className="hidden lg:flex flex-col w-64 h-screen bg-white shadow-lg border-r">
        <div className="p-6 text-center text-xl font-semibold bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-br-2xl">
          Admin Panel
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 my-1 rounded-xl text-sm font-medium transition-all duration-300 
                ${isActive
                    ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* --- Mobile Sidebar Button --- */}
      <div className="lg:hidden flex items-center justify-between bg-white shadow-md px-4 py-3">
        <h1 className="text-lg font-semibold text-[#0D4A8D]">Admin Panel</h1>
        <FontAwesomeIcon
          icon={isOpen ? faTimes : faBars}
          className="text-[#0D4A8D] text-xl cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        />
      </div>

      {/* --- Sidebar for Mobile --- */}
      <div
        className={`lg:hidden fixed top-0 left-0 h-full w-64 bg-white shadow-lg border-r z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-6 text-center text-xl font-semibold bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-br-2xl">
          Admin Panel
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setIsOpen(false)} // Close sidebar on navigation
                className={`flex items-center gap-3 px-4 py-2.5 my-1 rounded-xl text-sm font-medium transition-all duration-300 
                ${isActive
                    ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* --- Overlay when sidebar open --- */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
}
