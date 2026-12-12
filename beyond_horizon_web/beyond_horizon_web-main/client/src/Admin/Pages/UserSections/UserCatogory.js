import React, { useState } from "react";
import UserDetails from "./UserDetails";
import UserReports from "./UserReports";
import UserBookedKits from "./UserBookedKits";
import UserQuestionnaire from "./UserQuestionnaire";
import UserDNAReport from "./UserDNAReport";


const UserCatogory = ({ selectedUser, onClose,handleRefresh }) => {

    const sections = [
        { key: "details", label: "User Details" },
        { key: "reports", label: "Reports" },
        { key: "questionnaire", label: "Questionnaire" },
        { key: "kits", label: "Booked Kits" },
        { key: "quotes", label: "Upload DNA Report" },
    ];

    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className="p-4 sm:p-5 bg-[#edf3ff]">
            <div className="w-full text-black">
                <div className="mt-2 flex flex-col sm:flex-row gap-5 sm:gap-10 mb-5">
                    <div className="cursor-pointer" onClick={onClose}><i class="fa-solid fa-arrow-left"></i></div>
                    {sections.map((item, index) => (
                        <p
                            key={item.key}
                            onClick={() => setActiveIndex(index)}
                            className={`cursor-pointer text-lg font-semibold transition-opacity ${activeIndex === index
                                ? "opacity-100 text-black"
                                : "opacity-40 hover:opacity-70"
                                }`}
                        >
                            {item.label}
                        </p>
                    ))}
                </div>

                {sections[activeIndex].key === "details" && <UserDetails handleRefresh={handleRefresh} selectedUser={selectedUser} />}
                {sections[activeIndex].key === "reports" && <UserReports selectedUser={selectedUser} />}
                {sections[activeIndex].key === "questionnaire" && <UserQuestionnaire selectedUser={selectedUser} />}
                {sections[activeIndex].key === "kits" && <UserBookedKits selectedUser={selectedUser} />}
                {sections[activeIndex].key === "quotes" && <UserDNAReport selectedUser={selectedUser} />}

            </div>
        </div>
    );
};

export default UserCatogory;
