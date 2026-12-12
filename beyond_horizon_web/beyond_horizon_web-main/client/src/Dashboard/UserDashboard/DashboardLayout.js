import React, { useEffect, useState } from "react";
import Sidebar from "../Layout/Sidebar";
import { useNavigate } from "react-router-dom";
import Header from "../Layout/Header";

const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#edf3ff] relative h-screen flex flex-col poppins-regular">
      <Header />
      <div className="w-full flex-1 flex bg-contain bg-center overflow-hidden">
        <Sidebar />
        <div className="lg:w-[80%] w-[100%] bg-[#edf3ff] h-full mx-auto md:mt-0 mt-10 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
