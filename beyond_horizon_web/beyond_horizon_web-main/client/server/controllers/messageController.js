const express = require("express");
const execute = require("../db");
const { userAuth, consultantAuth } = require("../middleware/middleware");

const messageRouter = express.Router();

/** ✅ Dual Auth Middleware (works for both user & consultant) */
const dualAuth = async (req, res, next) => {
  try {
    let isUser = false;
    let isConsultant = false;

    // Wrap userAuth safely
    try {
      await new Promise((resolve, reject) => {
        userAuth(req, res, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      if (req.user) isUser = true;
    } catch (err) {
      console.log("User auth failed:", err.message);
    }

    // If user not authenticated, try consultant
    if (!isUser) {
      try {
        await new Promise((resolve, reject) => {
          consultantAuth(req, res, (err) => {
            if (err) return reject(err);
            resolve();
          });
        });
        if (req.consultant) isConsultant = true;
      } catch (err) {
        console.log("Consultant auth failed:", err.message);
      }
    }

    // ✅ Prevent sending another response if any previous middleware already did
    if (res.headersSent) {
      return;
    }

    if (!isUser && !isConsultant) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    next();
  } catch (error) {
    console.error("dualAuth error:", error);
    if (!res.headersSent) {
      return res.status(401).json({ message: "Authentication failed" });
    }
  }
};




/** ✅ Get all conversations (distinct appointments for logged-in user/consultant) */
const getConversations = async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const consultantId = req.consultant?.id || null;

    let query, params;

    if (userId) {
      // 🧑 User logged in → show consultants they’ve chatted with
      query = `
        SELECT 
          c.id AS id,
          c.full_name AS name,
          c.profile_picture AS profile_image,
          (
            SELECT m2.content 
            FROM messages m2 
            JOIN appointments a2 ON m2.appointment_id = a2.id
            WHERE a2.user_id = a.user_id AND a2.consultant_id = a.consultant_id
            ORDER BY m2.created_at DESC 
            LIMIT 1
          ) AS last_message,
          MAX(m.created_at) AS last_message_time
        FROM appointments a
        JOIN consultants c ON a.consultant_id = c.id
        LEFT JOIN messages m ON a.id = m.appointment_id
        WHERE a.user_id = ?
        GROUP BY c.id, c.full_name, c.profile_picture
        ORDER BY last_message_time DESC;
      `;
      params = [userId];
    } else {
      // 👨‍⚕️ Consultant logged in → show users they’ve chatted with
      query = `
        SELECT 
          u.id AS id,
          u.full_name AS name,
          u.profile_image AS profile_image,
          (
            SELECT m2.content 
            FROM messages m2 
            JOIN appointments a2 ON m2.appointment_id = a2.id
            WHERE a2.consultant_id = a.consultant_id AND a2.user_id = a.user_id
            ORDER BY m2.created_at DESC 
            LIMIT 1
          ) AS last_message,
          MAX(m.created_at) AS last_message_time
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        LEFT JOIN messages m ON a.id = m.appointment_id
        WHERE a.consultant_id = ?
        GROUP BY u.id, u.full_name, u.profile_image
        ORDER BY last_message_time DESC;
      `;
      params = [consultantId];
    }

    const conversations = await execute(query, params);
    return res.json(conversations);
  } catch (error) {
    console.error("getConversations error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};



/** ✅ Get all messages for one appointment */
const getMessageByApointmentId= async (req, res) => {
  try {
    const { appointment_id } = req.params;
    console.log("Fetching messages for appointment_id:", appointment_id);
    if (!appointment_id)
      return res.status(400).json({ message: "Invalid appointment ID" });
    const userId = req.user?.id || null;
    const consultantId = req.consultant?.id || null;
    console.log("User ID from token:", userId, "consultant ID from token:", consultantId);

    const [appointment] = await execute(
      "SELECT * FROM appointments WHERE id = ?",
      [appointment_id]
    );
    console.log("Appointment details:", appointment);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const authorized =
      (userId && appointment.user_id === userId) ||
      (consultantId && appointment.consultant_id === consultantId);
      console.log(userId,appointment.user_id, consultantId,appointment.consultant_id, authorized);
    if (!authorized) return res.status(403).json({ message: "Unauthorized" });

    const messages = await execute(
      `SELECT id, sender_type, content, created_at 
       FROM messages 
       WHERE appointment_id = ?
       ORDER BY created_at ASC`,
      [appointment_id]
    );

    res.json(messages);
  } catch (error) {
    console.error("getMessages error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** ✅ Send a new message */
const sendMessage= async (req, res) => {
  try {
    const { appointment_id, content } = req.body;
    if (!appointment_id || !content)
      return res.status(400).json({ message: "Invalid data" });

    const userId = req.user?.id || null;
    const consultantId = req.consultant?.id || null;
    const senderType = userId ? "user" : "consultant";

    const [appointment] = await execute(
      "SELECT * FROM appointments WHERE id = ?",
      [appointment_id]
    );
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const authorized =
      (userId && appointment.user_id === userId) ||
      (consultantId && appointment.consultant_id === consultantId);

    if (!authorized) return res.status(403).json({ message: "Unauthorized" });

    await execute(
      `INSERT INTO messages (appointment_id, user_id, consultant_id, sender_type, content, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, 0, NOW())`,
      [appointment_id, appointment.user_id, appointment.consultant_id, senderType, content]
    );

    res.json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    console.error("sendMessage error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {getConversations, getMessageByApointmentId, sendMessage    };
