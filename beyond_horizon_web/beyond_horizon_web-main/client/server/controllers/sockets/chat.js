export default function chatSocket(io) {
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join appointment-specific room
    socket.on("joinRoom", (appointmentId) => {
      socket.join(`appointment-${appointmentId}`);
    });

    // When message sent
    socket.on("sendMessage", (data) => {
      const { appointment_id, content, sender_type, user_id, consultant_id } = data;

      // Broadcast to that appointment room
      io.to(`appointment-${appointment_id}`).emit("newMessage", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}
