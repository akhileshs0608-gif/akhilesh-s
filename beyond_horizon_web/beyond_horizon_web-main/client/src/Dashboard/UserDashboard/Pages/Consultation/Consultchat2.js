import React, { useState, useEffect } from "react";
import DashboardLayout from "../../DashboardLayout";
import { io } from "socket.io-client";
import axios from "axios";
import { SERVER_URL } from "../../../../config/config";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";


export default function Consultchat2() {
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();
  const userToken = localStorage.getItem("token");

  /** ✅ Connect socket.io */
  useEffect(() => {
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    newSocket.on("connect", () => console.log("✅ Connected to socket:", newSocket.id));

   newSocket.on("receiveMessage", (data) => {
  console.log("📩 Received via socket:", data);
  setMessages((prev) => ({
    ...prev,
    [data.roomId]: [...(prev[data.roomId] || []), data.message],
  }));
});

    return () => newSocket.disconnect();
  }, []);

  /** ✅ Fetch all conversations */
  useEffect(() => {
    async function fetchConversations() {
      try {
        const res = await axios.get(`${SERVER_URL}/api/user/conversations`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          }
         
        });
        console.log("Fetched conversations:", res.data);
        setConversations(res.data.data);
        if (res.data.data.length > 0) setActiveChatId(res.data.data[0].appointment_id);
      } catch (err) {
        console.error("Error fetching conversations:", err);
      }
    }
    fetchConversations();
  }, []);

  /** ✅ Fetch messages when active chat changes */
  useEffect(() => {
    if (!activeChatId) return;
    async function fetchMessages() {
      try {
        const res = await axios.get(`${SERVER_URL}/api/user/messages/${activeChatId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
        });
        setMessages((prev) => ({ ...prev, [activeChatId]: res.data }));
        socket?.emit("joinRoom", { roomId: activeChatId });
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    }
    fetchMessages();
  }, [activeChatId, socket]);

  /** ✅ Send message */
 const handleSendMessage = async () => {
  if (!newMessage.trim() || !activeChatId) return;

  const messagePayload = {
    appointment_id: activeChatId,
    content: newMessage,
  };

  try {
    // 1️⃣ Save message to DB
    const res = await axios.post(
      `${SERVER_URL}/api/user/sendmessage`,
      messagePayload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
      }
    );

    // Backend should return saved message with id, sender_type, created_at
    const savedMessage = res.data?.data;

    // 2️⃣ Add locally for instant UI update
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), savedMessage],
    }));

    setNewMessage("");

    // 3️⃣ Emit via socket (broadcast to other side)
    socket.emit("sendMessage", {
      roomId: activeChatId,
      message: savedMessage, // use DB-like structure
    });
  } catch (err) {
    console.error("Error sending message:", err);
  }
};


  const handleKeyDown = (e) => e.key === "Enter" && handleSendMessage();

  /** ✅ Filter conversation list */
  const filteredConvos = conversations.filter((c) =>
    c.consultant_name.toLowerCase().includes(searchText.toLowerCase())
  );

  const activeChat = conversations.find((c) => c.appointment_id === activeChatId);
  console.log("Active Chat:", activeChat);
  const activeMessages = messages[activeChatId] || [];

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <div className="w-[100%] lg:w-80 bg-white border-r border-gray-200 flex flex-col">
            
<button
            onClick={() => navigate("/user/consultant-finder")}

            className="flex items-center gap-2 text-lg"
          >
            <ArrowLeft  className="w-5 h-5" />
           <div className="p-4 font-bold text-xl">Chat</div>
          </button>
          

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
                  key={conv.appointment_id}
                  onClick={() => setActiveChatId(conv.appointment_id)}
                  className={`rounded-3 flex items-center gap-3 px-4 py-3 w-full text-left focus:outline-none ${
                    isActive ? "bg-[#0065BE] text-white" : "hover:bg-gray-100"
                  }`}
                >
                  <img
                      src={conv?.consultant_image ? `${SERVER_URL}${conv.consultant_image}` : '/assets/images/user.svg'}
                    
                    alt={conv.consultant_name}
                    className={`w-10 h-10 rounded-full ${
                      isActive ? "ring-2 ring-white" : ""
                    }`}
                  />
                  <div className="flex flex-col overflow-hidden text-black">
                    <span
                      className={`font-semibold truncate ${
                        isActive ? "text-white" : ""
                      }`}
                    >
                      {conv.consultant_name}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        isActive ? "text-blue-200" : "text-gray-600"
                      }`}
                    >
                      {conv.last_message || "No messages yet"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex flex-col flex-1 bg-blue-50 pb-5 pb-lg-0">
          <div className="flex items-center gap-3 p-4 border-b border-gray-300 bg-white">
            <img
                            src={activeChat?.consultant_image  ? `${SERVER_URL}${activeChat?.consultant_image}` : '/assets/images/user.svg'}
              
              alt={activeChat?.consultant_name}
              className="w-12 h-12 rounded-full"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-black">{activeChat?.consultant_name}</span>
              <span className="text-sm text-black">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            <div className="flex justify-center mb-4">
              <div className="px-4 py-1 text-sm text-white bg-gray-400 fw-medium rounded-full select-none">
                Today
              </div>
            </div>

            {activeMessages.length > 0 ? (
  activeMessages.map((msg) => {
    // 🧩 "You" when the sender is the user
    const isYou = msg.sender_type === "user";

    const messageTime = new Date(msg.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <div
        key={msg.id}
        className={`flex mb-3 ${isYou ? "justify-end" : "justify-start"}`}
      >
        {/* Avatar - show only for consultant */}
        {!isYou && activeChat?.consultant_image && (
          <img
                          src={activeChat?.consultant_image  ? `${SERVER_URL}${activeChat?.consultant_image}` : '/assets/images/user.svg'}
            
            alt={msg.sender_type}
            className="w-8 h-8 rounded-full mr-2 object-cover border"
          />
        )}

        <div className="flex flex-col max-w-[70%]">
          {/* Message bubble */}
          <div
            className={`px-4 py-2 rounded-2xl text-sm shadow-md ${
              isYou
                ? "bg-[#0065BE] text-white rounded-br-none"
                : "bg-gray-100 text-gray-900 rounded-bl-none"
            }`}
          >
            {msg.content}
          </div>

          {/* Sender + time */}
          <div
            className={`text-xs mt-1 ${
              isYou ? "text-right text-gray-400" : "text-gray-500"
            }`}
          >
            {isYou ? "You" : activeChat?.consultant_name} • {messageTime}
          </div>
        </div>

        {/* Padding for sent messages to align properly */}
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

          {/* Input Box */}
          <div className="p-4 bg-white border-t border-gray-300 flex items-center gap-3 rounded-t-xl">
            <input
              type="text"
              placeholder="Type a message"
              className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button onClick={handleSendMessage}>
              <i className="fa-solid fa-paper-plane" style={{ color: "#00000080" }}></i>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
