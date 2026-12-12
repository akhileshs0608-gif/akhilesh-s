import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";

const UserQuestionnaire = ({ selectedUser }) => {
  const [sections, setSections] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    if (selectedUser?.id) {
      fetchUserQuestionnaire();
    }
  }, [selectedUser]);

  const fetchUserQuestionnaire = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${SERVER_URL}/api/admin/get-user-questionnaire?user_id=${selectedUser.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        setSections(res.data.data.sections || []);

        const ans = {};
        res.data.data.answers.forEach((a) => {
          ans[a.question_id] = a.answer_text;
        });
        setAnswers(ans);
      } else {
        toast.error("Failed to fetch questionnaire.");
      }
    } catch (error) {
      console.error("Error fetching questionnaire:", error);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-5 bg-[#edf3ff] rounded-xl shadow-sm">

      {loading ? (
        <p className="text-gray-600">Loading questionnaire...</p>
      ) : sections.length === 0 ? (
        <p className="text-gray-600">No questionnaire data available.</p>
      ) : (
        <div className="space-y-6">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-white shadow-md rounded-xl p-5 border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-[#0C4E91] mb-3">
                {section.title}
              </h3>

              {section.questions && section.questions.length > 0 ? (
                <div className="space-y-4">
                  {section.questions.map((q) => (
                    <div
                      key={q.id}
                      className="border-b border-gray-200 pb-3 last:border-none"
                    >
                      <p className="font-medium text-black mb-2">
                        {q.id}. {q.question_text}{" "}
                        <span className="text-red-500">*</span>
                      </p>

                      {answers[q.id] ? (
                        <p className="bg-gray-100 text-green-800 p-2 rounded-md font-medium">
                          {answers[q.id]}
                        </p>
                      ) : (
                        <p className="bg-gray-100 text-gray-600 p-2 rounded-md italic">
                          Not Answered
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No questions in this section.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserQuestionnaire;
