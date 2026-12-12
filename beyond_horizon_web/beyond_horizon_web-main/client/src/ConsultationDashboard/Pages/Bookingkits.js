import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SERVER_URL } from "../../config/config";

export default function Bookingkits() {
  const bookingKitsData = [
    {
      title: "Nutrition",
      subtitle: "Expert Lifestyle Advice",
      advice: [
        "Painless swab sample collection.",
        "Personalized nutrition plan.",
        "Expert lifestyle advice.",
      ],
      price: "200",
      paymentStatus: "Kit_ordered",
      bookedOn: "11/3/2024",
    },
    {
      title: "Fitness",
      subtitle: "Personal Fitness Assessment",
      advice: [
        "Includes strength test.",
        "Daily workout tracker.",
        "Expert fitness guidance.",
      ],
      price: "350",
      paymentStatus: "Paid",
      bookedOn: "14/2/2024",
    },
    {
      title: "Wellness",
      subtitle: "Mind & Body Wellness",
      advice: [
        "Stress level analysis.",
        "Meditation guidance.",
        "Holistic lifestyle recommendations.",
      ],
      price: "150",
      paymentStatus: "Pending",
      bookedOn: "20/1/2024",
    },
    {
      title: "Wellness",
      subtitle: "Mind & Body Wellness",
      advice: [
        "Stress level analysis.",
        "Meditation guidance.",
        "Holistic lifestyle recommendations.",
      ],
      price: "150",
      paymentStatus: "Pending",
      bookedOn: "20/1/2024",
    },
  ];
    const token = localStorage.getItem("consultantToken");

const navigate = useNavigate();
  useEffect(() => {
    document.title = "Consultation Dashboard - Beyond Horizon";
    const checkPasswordStatus = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/api/consultant/checkPasswordStatus`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        console.log(data,'password status');
        if (data && data.password_status === 'system') {
          navigate('/consultant-update-password');
        }
      } catch (err) {
        console.error("Error checking password status:", err);
      }
    };
    checkPasswordStatus();
  }, []);
  return (
    <div className="bg-white rounded-4 p-4 shadow-md shadow-black/50 flex flex-grow overflow-hidden overflow-y-auto">
      <div className="w-full text-black ">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 mb-4">
          {bookingKitsData.map((kit, i) => (
            <div key={i} className="bg-[#EEF4FF] rounded-lg p-6 border">
              <p className="font-bold text-xl mb-2">{kit.title}</p>
              <p className="font-extrabold mb-2">{kit.subtitle}</p>
              <ul className="list-disc list-inside mb-2 space-y-1">
                {kit.advice.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
              <p className="mb-2">
                <span className="font-extrabold">Price:</span> {kit.price}
              </p>
              <p className="mb-2">
                <span className="font-extrabold">Payment Status:</span>{" "}
                {kit.paymentStatus}
              </p>
              <p className="mb-2">
                <span className="font-extrabold">Booked on:</span>{" "}
                {kit.bookedOn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
