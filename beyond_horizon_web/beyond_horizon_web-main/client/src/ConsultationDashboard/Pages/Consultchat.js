import React, { useState, useEffect } from "react";
import DashboardLayout from "./DashboardLayout";
import { io } from "socket.io-client";
import axios from "axios";
import { SERVER_URL } from "../../config/config";
import { useNavigate } from "react-router-dom";

export default function Consultchat() {
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [searchText, setSearchText] = useState("");
  const consultantToken = localStorage.getItem("consultantToken");
  const navigate = useNavigate();
  
  const token = localStorage.getItem("consultantToken");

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
  }, [navigate, token]);

  // ✅ Connect socket
  useEffect(() => {
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    newSocket.on("connect", () => console.log("Connected to socket:", newSocket.id));
    
    newSocket.on("receiveMessage", (data) => {
      console.log("📩 Received via socket:", data);
      // Safely handle incoming message
      if (data && data.message && data.roomId) {
        setMessages((prev) => ({
          ...prev,
          [data.roomId]: [...(prev[data.roomId] || []), {
            ...data.message,
            // Ensure message has required properties
            id: data.message.id || Date.now() + Math.random(),
            content: data.message.content || "",
            sender_type: data.message.sender_type || "user",
            created_at: data.message.created_at || new Date().toISOString()
          }],
        }));
      }
    });

    return () => newSocket.disconnect();
  }, []);

  // ✅ Fetch user’s conversations
  useEffect(() => {
    async function fetchConvos() {
      try {
        const res = await axios.get(`${SERVER_URL}/api/consultant/conversations`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${consultantToken}`
          }
        });

        setConversations(res.data.data || []);
        if (res.data.data && res.data.data.length > 0) {
          setActiveChatId(res.data.data[0].appointment_id);
        }
      } catch (err) {
        console.error("Error fetching conversations:", err);
      }
    }
    fetchConvos();
  }, [consultantToken]);

  // ✅ Fetch chat messages when a conversation is selected
  useEffect(() => {
    if (!activeChatId) return;
    async function fetchMessages() {
      if (!consultantToken) {
        console.error("No token found in localStorage");
        return;
      }

      try {
        const res = await axios.get(`${SERVER_URL}/api/consultant/messages/${activeChatId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${consultantToken}`,
          },
        });
        
        // Ensure messages array is properly formatted
        const formattedMessages = Array.isArray(res.data) 
          ? res.data.map(msg => ({
              id: msg.id || Date.now() + Math.random(),
              content: msg.content || "",
              sender_type: msg.sender_type || "user",
              created_at: msg.created_at || new Date().toISOString()
            }))
          : [];
          
        setMessages((prev) => ({ ...prev, [activeChatId]: formattedMessages }));
        socket?.emit("joinRoom", { roomId: activeChatId });
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    }
    fetchMessages();
  }, [activeChatId, socket, consultantToken]);

  // ✅ Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeChatId || !socket) return;

    try {
      const res = await axios.post(
        `${SERVER_URL}/api/consultant/sendmessage`,
        {
          appointment_id: activeChatId,
          content: newMessage,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${consultantToken}`,
          },
        }
      );
      
      const savedMessage = res.data?.data;
      if (savedMessage) {
        // Ensure message has proper structure
        const formattedMessage = {
          id: savedMessage.id || Date.now() + Math.random(),
          content: savedMessage.content || newMessage,
          sender_type: savedMessage.sender_type || "consultant",
          created_at: savedMessage.created_at || new Date().toISOString()
        };

        // Update local state
        setMessages((prev) => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] || []), formattedMessage],
        }));
        
        setNewMessage("");
        
        // Emit via socket
        socket.emit("sendMessage", {
          roomId: activeChatId,
          message: formattedMessage,
        });
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const handleKeyDown = (e) => e.key === "Enter" && handleSendMessage();

  const filteredConvos = conversations.filter((c) =>
    c.user_name?.toLowerCase().includes(searchText.toLowerCase())
  );

  const activeChat = conversations.find((c) => c.appointment_id === activeChatId);
  const activeMessages = messages[activeChatId] || [];

  // Debug logging
  console.log("Active Chat:", activeChat);
  console.log("Active Messages:", activeMessages);
  console.log("Messages object:", messages);

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <div className="w-[100%] lg:w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 font-bold text-xl">Chat</div>
          <div className="px-4 pb-4">
            <input
              type="text"
              placeholder="Search"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <div className="overflow-auto flex-1 divide-y divide-gray-200 p-3">
            {filteredConvos.map((conv) => {
              const isActive = conv.appointment_id === activeChatId;
              return (
                <button
                  key={conv.appointment_id || conv.id}
                  onClick={() => setActiveChatId(conv.appointment_id)}
                  className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-3 focus:outline-none ${
                    isActive ? "bg-[#0065BE] text-white" : "hover:bg-gray-100"
                  }`}
                >
                  <img
                    src={conv?.user_image ? `${SERVER_URL}${conv.user_image}` : '/assets/images/user.svg'}
                    alt={conv.user_name || "User"}
                    className={`w-10 h-10 rounded-full ${isActive ? "ring-2 ring-white" : ""}`}
                  />
                  <div className="flex flex-col overflow-hidden text-black">
                    <span
                      className={`font-semibold truncate ${
                        isActive ? "text-white" : ""
                      }`}
                    >
                      {conv.user_name || "Unknown User"}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        isActive ? "text-blue-200" : "text-gray-600"
                      }`}
                    >
                      {conv.last_message || "No messages"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Section */}
        <div className="flex flex-col flex-1 bg-blue-50 pb-5 pb-lg-0">
          <div className="flex items-center gap-3 p-4 border-b border-gray-300 bg-white">
            <img
              src={activeChat?.user_image ? `${SERVER_URL}${activeChat.user_image}` : '/assets/images/user.svg'}
              alt={activeChat?.user_name || "User"}
              className="w-12 h-12 rounded-full"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-black">
                {activeChat?.user_name || "Select a chat"}
              </span>
              <span className="text-sm text-black">Online</span>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {activeMessages.length > 0 ? (
              activeMessages.map((msg, index) => {
                // Use index as fallback key if msg.id doesn't exist
                const messageKey = msg.id || `msg-${index}-${Date.now()}`;
                const isYou = msg?.sender_type === "consultant";
                const messageTime = msg?.created_at 
                  ? new Date(msg.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                return (
                  <div
                    key={messageKey}
                    className={`flex mb-3 ${isYou ? "justify-end" : "justify-start"}`}
                  >
                    {/* Avatar for other person */}
                    {!isYou && activeChat?.user_image && (
                      <img
                        src={activeChat.user_image ? `${SERVER_URL}${activeChat.user_image}` : '/assets/images/user.svg'}
                        alt={msg?.sender_type || "user"}
                        className="w-8 h-8 rounded-full mr-2 object-cover border"
                      />
                    )}

                    <div className="flex flex-col max-w-[70%]">
                      <div
                        className={`px-4 py-2 rounded-2xl text-sm shadow-md ${
                          isYou
                            ? "bg-[#0065BE] text-white rounded-br-none"
                            : "bg-gray-100 text-gray-900 rounded-bl-none"
                        }`}
                      >
                        {msg?.content || ""}
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          isYou ? "text-right text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {isYou ? "You" : activeChat?.user_name || "User"} • {messageTime}
                      </div>
                    </div>

                    {isYou && <div className="w-8" />}
                  </div>
                );
              })
            ) : (
              <div className="text-gray-400 text-center py-8">
                No messages yet. Start the conversation 👋
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t border-gray-300 flex items-center gap-3 rounded-t-xl">
            <input
              type="text"
              placeholder="Type a message"
              className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!activeChatId}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!activeChatId || !newMessage.trim()}
              className={`${!activeChatId || !newMessage.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <i className="fa-solid fa-paper-plane" style={{ color: "#00000080" }}></i>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}