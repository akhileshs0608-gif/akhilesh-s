const jwt = require('jsonwebtoken');
const express = require('express');
const consultantRouter = express.Router();
const bcrypt = require('bcrypt');
const { consultantAuth } = require("../middleware/middleware");
const execute = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const moment = require("moment");
const { getConversations,getMessageByApointmentId,sendMessage } = require('./messageController');


const PROFILE_DIR = path.join(__dirname, "..", "consultant", "profile");

// Ensure directory exists
if (!fs.existsSync(PROFILE_DIR)) {
  fs.mkdirSync(PROFILE_DIR, { recursive: true });
}


const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PROFILE_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const sendNotification = async ({ role, category, title, description, route, userId = null }) => {
    try {
        // Ensure category matches frontend categories
        const validCategories = [
            'Alerts',
            'Payments', 
            'consent form sign',
            'questionnaire Form',
            'new report uploaded',
            'consultation upcoming'
        ];
        
        // Normalize category to match frontend
        let normalizedCategory = category;
        if (category.toLowerCase().includes('payment')) {
            normalizedCategory = 'Payments';
        } else if (category.toLowerCase().includes('consent')) {
            normalizedCategory = 'consent form sign';
        } else if (category.toLowerCase().includes('questionnaire')) {
            normalizedCategory = 'questionnaire Form';
        } else if (category.toLowerCase().includes('report')) {
            normalizedCategory = 'new report uploaded';
        } else if (category.toLowerCase().includes('consultation') || category.toLowerCase().includes('appointment')) {
            normalizedCategory = 'consultation upcoming';
        } else if (category.toLowerCase().includes('alert')) {
            normalizedCategory = 'Alerts';
        }
        await execute(
            `INSERT INTO notifications (user_id, role, category, title, description, route, status, created_at) 
             VALUES (?, ?, ?, ?, ?, ?, 'unread', NOW())`,
            [userId, role, normalizedCategory, title, description, route]
        );
        console.log(`📢 Notification sent: ${title} - ${normalizedCategory}`);
        return true;
    } catch (err) {
        console.error('❌ Error sending notification:', err);
        return false;
    }
};
const uploadProfile = multer({
  storage: profileStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, JPEG, and PNG are allowed"), false);
  },
});

const storageReports = multer.diskStorage({
  destination: (req, file, cb) => {
    // go up one level from controllers → server → uploads/reports
    const dir = path.join(__dirname, "../uploads/reports");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `report-${unique}${ext}`);
  },
});

 const uploadReport = multer({
  storage: storageReports,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"), false);
  },
});

consultantRouter.post('/login', async (req, res) => {
    const { email, password } = req.body;
    console.log("Consultant Login Attempt:", email);
    try {

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required.' });
        }
        const query = 'SELECT * FROM consultants WHERE email = ?';
        const params = [email];
        const result = await execute(query, params);
        if (result.length === 0) {
            return res.status(401).json({ message: 'Email not exist.' });
        }
        const admin = result[0];
        console.log("Consultant Found:", admin.full_name);
        const isPasswordValid = await bcrypt.compare(password, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid password.' });
        }
        const token = jwt.sign({ email, role: 'consultant',username:admin?.full_name, userId: admin.id,password_status:admin.password_status  }, process.env.JWT_SECRET, { expiresIn: '24h' });
        return res.status(200).json({ message: "Login Successfull", token, admin: { email: admin.email, role: admin.role,password_status:admin.password_status } });
    } catch (error) {

        console.error('Login error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

consultantRouter.get('/checkPasswordStatus', consultantAuth, async (req, res) => {
    try {
        const consultantId = req.consultant.id;
        const [consultant] = await execute('SELECT password_status FROM consultants WHERE id = ?', [consultantId]);
        if (!consultant) {
            return res.status(404).json({ message: 'Consultant not found.' });
        }
        return res.status(200).json({ password_status: consultant.password_status }); 
    } catch (error) {
        console.error('Error checking password status:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

consultantRouter.post('/change-password', consultantAuth, async (req, res) => {
    try {
        const consultantId = req.consultant.id;
        const { currentPassword, newPassword,type } = req.body;
        if(type == "update"){

            const [consultant] = await execute('SELECT password FROM consultants WHERE id = ?', [consultantId]);
            if (!consultant) {
                return res.status(404).json({ message: 'Consultant not found.' });
            }
            const isPasswordValid = await bcrypt.compare(currentPassword, consultant.password);
            if (!isPasswordValid) {
                return res.status(401).json({ message: 'Current password is incorrect.' });
            }
        }
        
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await execute('UPDATE consultants SET password = ?, password_status = ? WHERE id = ?', [hashedPassword,'updated', consultantId]);
        return res.status(200).json({ status:true,message: 'Password updated successfully.' }); 
    } catch (error) {
        console.error('Error checking password status:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});


// 📍 Get dashboard stats
consultantRouter.get("/dashboard/stats",consultantAuth,  async (req, res) => {
  try {
    const consultantId = req.consultant.id; // from JWT
    const today = moment().format("YYYY-MM-DD");
    console.log("Fetching dashboard stats for consultant ID:", today);
    // 🔹 Total today's appointments
    const [appointments] = await execute(
      `SELECT COUNT(*) AS total FROM appointments 
       WHERE consultant_id = ? AND appointment_date = ?`,
      [consultantId, today]
    );

    // 🔹 Unread messages
    const [messages] = await execute(
      `SELECT COUNT(*) AS total FROM messages 
       WHERE consultant_id = ? AND is_read = 0`,
      [consultantId]
    );

    // 🔹 Pending reports (appointments that have no report entry yet)
    const [pendingReports] = await execute(
      `SELECT COUNT(*) AS total
       FROM appointments a
       LEFT JOIN consultation_reports r ON a.id = r.appointment_id
       WHERE a.consultant_id = ? 
       AND a.status = 'completed' 
       AND r.id IS NULL`,
      [consultantId]
    );

    res.json({
      success: true,
      data: {
        todaysAppointments: appointments.total || 0,
        unreadMessages: messages.total || 0,
        pendingReports: pendingReports.total || 0,
      },
    });
  } catch (err) {
    console.error("Error fetching dashboard stats:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

consultantRouter.get("/dashboard/appointments", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const { type = "upcoming", page = 1, limit = 3, date } = req.query;
    const offset = (page - 1) * limit;
    const today = moment().format("YYYY-MM-DD");

    let query = `
      SELECT 
        a.id, 
        a.appointment_time AS time, 
        a.name AS user, 
        a.category AS service, 
        a.status, 
        a.appointment_date
      FROM appointments a
      WHERE a.consultant_id = ?
    `;

    const params = [consultantId];

    // ✅ If a specific date is provided, filter by that date
    if (date) {
      query += ` AND a.appointment_date = ? `;
      params.push(date);
    } else if (type === "upcoming") {
      query += ` 
        AND a.appointment_date >= ? 
        AND a.status NOT IN ('cancelled', 'completed')
      `;
      params.push(today);
    } else {
      query += ` 
        AND (a.appointment_date < ? OR a.status IN ('completed', 'cancelled'))
      `;
      params.push(today);
    }

    // ✅ Add sorting and pagination
    query +=
      type === "upcoming"
        ? ` ORDER BY a.appointment_date ASC, a.appointment_time ASC LIMIT ? OFFSET ?`
        : ` ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT ? OFFSET ?`;

    params.push(Number(limit), Number(offset));

    const appointments = await execute(query, params);

    res.json({
      success: true,
      data: appointments,
      pagination: {
        page: Number(page),
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.error("Error fetching appointments:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


consultantRouter.put("/appointments/:id/status", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const appointmentId = req.params.id;
    const { status,cancellation_reason } = req.body;

    // ✅ Match your DB enum exactly
    const validStatuses = ["available", "booked", "completed", "cancelled", "expired"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    // ✅ Check if appointment exists and belongs to this consultant
    const [appointment] = await execute(
      "SELECT id, consultant_id FROM appointments WHERE id = ?",
      [appointmentId]
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (appointment.consultant_id !== consultantId) {
      return res.status(403).json({ success: false, message: "Not authorized to update this appointment" });
    }

    if (status == 'cancelled' && !cancellation_reason) {
      return res.status(400).json({
        success: false,
        message: "Cancellation reason is required"
      });
    }
    await execute(
      "UPDATE appointments SET status = ?,cancel_reason=?, updated_at = NOW() WHERE id = ?",
      [status,cancellation_reason, appointmentId]
    );

    return res.json({
      success: true,
      message: `Appointment status updated to '${status}' successfully.`,
      data: { appointmentId, status },
    });

  } catch (error) {
    console.error("Error updating appointment status:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
consultantRouter.post(
  "/upload-report",
  consultantAuth,
  uploadReport.single("file"), // should match 'file' from formData
  async (req, res) => {
    try {
      const consultantId = req.consultant.id;
      const { user_id, report_title, report_summary,appointment_id } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ success: false, message: "No PDF file uploaded" });
      }

      if (!user_id || !report_title) {
        return res
          .status(400)
          .json({ success: false, message: "Missing required fields (user or title)" });
      }

      // ✅ Optional: verify the user exists
      const [user] = await execute("SELECT id FROM users WHERE id = ?", [user_id]);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      const checktype = await execute('select * from consultants where id = ?',[consultantId]);
      const type = checktype[0]?.category || 'geneticist';
      // ✅ Save report record
      await execute(
        `INSERT INTO consultation_reports 
        (consultant_id, user_id, report_title, report_summary, file_path, uploaded_at,appointment_id,type)
        VALUES (?, ?, ?, ?, ?, NOW(), ?,?)`,
        [
          consultantId,
          user_id,
          report_title,
          report_summary,
          `/uploads/reports/${file.filename}`,
          appointment_id,
          type
        ]
      );
await sendNotification({
        role: "user",
        category: "new report uploaded", // This matches frontend category
        userId: user_id,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report Uploaded`,
        description: `${checktype[0]?.full_name || 'Consultant'} has uploaded a ${type} report titled "${report_title}".`,
        route: `/user/AppointmentDetails/${appointment_id}`
      });
      return res.json({
        success: true,
        message: "Report uploaded and shared successfully!",
        fileUrl: `/uploads/reports/${file.filename}`,
      });
    } catch (error) {
      console.error("Error uploading report:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error while uploading report",
      });
    }
  }
);

consultantRouter.get("/completed-appointments", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const rows = await execute(
      `SELECT a.id AS appointment_id, u.id, u.full_name AS name, u.profile_image AS image
       FROM appointments a
       JOIN users u ON a.user_id = u.id
       WHERE a.consultant_id = ? AND a.status = 'completed'`,
      [consultantId]
    );

    res.json({ success: true, users: rows || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch completed appointments" });
  }
});

consultantRouter.put(
  "/profile",
  consultantAuth,
  uploadProfile.single("profile_picture"), // handle optional image
  async (req, res) => {
    try {
      const consultantId = req.consultant.id;
      const {
        fullName,
        degrees,
        languages,
        location,
        category, // ✅ changed from specialty
        experience,
        bio, // ✅ changed from profession
        areaOfFocus,
        meetingPreference,
      } = req.body;

      let filePath = null;
      if (req.file) {
        filePath = `/consultant/profile/${req.file.filename}`;

        // 🔹 Delete old profile picture if exists
        const [old] = await execute(
          `SELECT profile_picture FROM consultants WHERE id = ?`,
          [consultantId]
        );
        if (old?.profile_picture) {
          const oldPath = path.join(__dirname, "..", old.profile_picture);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
      }

      // ✅ Update query with correct field mapping
      await execute(
        `UPDATE consultants 
         SET 
           full_name = ?, 
           degrees = ?, 
           languages = ?, 
           location = ?, 
           category = ?, 
           experience = ?, 
           bio = ?, 
           area_of_focus = ?, 
           meeting_preference = ?, 
           ${filePath ? "profile_picture = ?, " : ""} 
           updated_at = NOW()
         WHERE id = ?`,
        filePath
          ? [
              fullName,
              degrees,
              languages,
              location,
              category,
              experience,
              bio,
              areaOfFocus,
              meetingPreference,
              filePath,
              consultantId,
            ]
          : [
              fullName,
              degrees,
              languages,
              location,
              category,
              experience,
              bio,
              areaOfFocus,
              meetingPreference,
              consultantId,
            ]
      );

      res.json({
        success: true,
        message: "Profile updated successfully",
        profile_picture: filePath || "No change",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

consultantRouter.get("/profile", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const [consultant] = await execute(
      `SELECT 
          id, full_name, email, phone, category, 
          meeting_preference, profile_picture, bio, 
          degrees, languages, location, experience, area_of_focus
       FROM consultants 
       WHERE id = ?`,
      [consultantId]
    );

    if (!consultant) {
      return res
        .status(404)
        .json({ success: false, message: "Consultant not found" });
    }

    // ✅ Generate full image URL for frontend
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    consultant.profile_picture = consultant.profile_picture
      ? `${baseUrl}${consultant.profile_picture}`
      : null;

    res.json({ success: true, data: consultant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



/**
 * 🟢 POST /consultant/availability/publish
 * Save weekly schedule into slots table
 */
consultantRouter.post("/availability/publish", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const { schedule } = req.body;

    if (!schedule || !Array.isArray(schedule)) {
      return res.status(400).json({ success: false, message: "Invalid schedule data" });
    }

    const today = moment();
    const next14Days = Array.from({ length: 14 }, (_, i) => today.clone().add(i, "days"));

    const slotsToInsert = [];

    for (const date of next14Days) {
      const weekday = date.format("dddd");
      const dayData = schedule.find((d) => d.day === weekday && d.active);
      if (!dayData) continue;

      const slotDate = date.format("YYYY-MM-DD");
      const seenSlots = new Set(); // ✅ Prevent duplicate time ranges per day

      for (const range of dayData.ranges) {
        const key = `${slotDate}-${range.start}-${range.end}`;

        // ⛔ Skip if same time range already exists in the same schedule
        if (seenSlots.has(key)) continue;
        seenSlots.add(key);

        // ✅ Validate that start < end
        if (moment(range.end, "HH:mm").isSameOrBefore(moment(range.start, "HH:mm"))) {
          return res.status(400).json({
            success: false,
            message: `Invalid range on ${weekday}: start time must be before end time`,
          });
        }

        slotsToInsert.push([
          consultantId,
          slotDate,
          range.start,
          range.end,
          "available",
        ]);
      }
    }

    if (slotsToInsert.length === 0) {
      return res.status(400).json({ success: false, message: "No valid slots to insert" });
    }

    // ✅ Delete existing slots for same 14-day window (to refresh)
    await execute(
      `DELETE FROM slots WHERE consultant_id = ? AND slot_date BETWEEN ? AND ?`,
      [consultantId, today.format("YYYY-MM-DD"), today.clone().add(13, "days").format("YYYY-MM-DD")]
    );

    // ✅ Fetch existing slots from DB to prevent duplicates if still present
    const existingSlots = await execute(
      `SELECT slot_date, start_time, end_time FROM slots WHERE consultant_id = ?`,
      [consultantId]
    );

    const existingSet = new Set(
      existingSlots.map(
        (s) => `${s.slot_date}-${s.start_time}-${s.end_time}`
      )
    );

    // ✅ Filter out duplicates already in DB
    const uniqueSlots = slotsToInsert.filter(
      ([, date, start, end]) => !existingSet.has(`${date}-${start}-${end}`)
    );

    if (uniqueSlots.length === 0) {
      return res.status(400).json({ success: false, message: "All slots already exist" });
    }

    // ✅ Insert all unique slots
    await execute(
      `INSERT INTO slots (consultant_id, slot_date, start_time, end_time, status) VALUES ?`,
      [uniqueSlots]
    );

    res.json({
      success: true,
      message: "Availability published successfully",
      inserted: uniqueSlots.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
});



/**
 * 🟣 GET /consultant/availability
 * Fetch consultant’s upcoming availability (next 14 days)
 */
// ✅ GET consultant availability
consultantRouter.get("/availability", consultantAuth, async (req, res) => {
  try {
    const consultantId = req.consultant.id;
    const today = moment().startOf("day");
    const endDate = today.clone().add(13, "days").endOf("day");

    const slots = await execute(
      `SELECT slot_date, start_time, end_time, status 
       FROM slots 
       WHERE consultant_id = ? 
         AND status = 'available'
         AND slot_date BETWEEN ? AND ?
       ORDER BY slot_date, start_time`,
      [consultantId, today.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")]
    );

    const data = [];

    // Group by unique date
    const groupedByDate = slots.reduce((acc, slot) => {
      if (!acc[slot.slot_date]) acc[slot.slot_date] = [];
      acc[slot.slot_date].push({
        start: slot.start_time.slice(0, 5),
        end: slot.end_time.slice(0, 5),
      });
      return acc;
    }, {});

    for (const date in groupedByDate) {
      const weekday = moment(date).format("dddd");
      data.push({
        date,
        day: weekday,
        ranges: groupedByDate[date],
      });
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch slots" });
  }
});





/**
 * 🔵 PUT /consultant/slots/:id
 * Update slot status (e.g., mark booked, block slot, etc.)
 */
consultantRouter.put("/slots/:id", consultantAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'available' | 'booked' | 'blocked'

    if (!["available", "booked", "blocked"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    await execute(
      `UPDATE slots SET status = ? WHERE id = ?`,
      [status, id]
    );

    res.json({ success: true, message: "Slot updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

consultantRouter.get("/conversations", consultantAuth, async (req, res) => {
  try {
    console.log("getConsultantConversations called", req.consultant);

    // 🧩 Step 1: Validate logged-in consultant
    if (!req.consultant || !req.consultant.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Consultant not found in request.",
      });
    }

    const consultantId = req.consultant.id;

    // 🧩 Step 2: Validate consultant exists
    const [consultantExists] = await execute(
      "SELECT id FROM consultants WHERE id = ? LIMIT 1",
      [consultantId]
    );
    if (!consultantExists) {
      return res.status(404).json({
        success: false,
        message: "Consultant not found.",
      });
    }

    // 🧩 Step 3: Fetch distinct users with latest appointment & message
    const query = `
      SELECT 
        u.id AS user_id,
        u.full_name AS user_name,
        u.profile_image AS user_image,

        -- 🧠 Latest appointment_id for this user-consultant pair
        (
          SELECT a2.id 
          FROM appointments a2
          WHERE a2.consultant_id = a.consultant_id AND a2.user_id = a.user_id
          ORDER BY a2.created_at DESC
          LIMIT 1
        ) AS appointment_id,

        -- 💬 Latest message content
        (
          SELECT m2.content 
          FROM messages m2
          JOIN appointments a3 ON m2.appointment_id = a3.id
          WHERE a3.consultant_id = a.consultant_id AND a3.user_id = a.user_id
          ORDER BY m2.created_at DESC
          LIMIT 1
        ) AS last_message,

        -- ⏰ Latest message time
        (
          SELECT m3.created_at 
          FROM messages m3
          JOIN appointments a4 ON m3.appointment_id = a4.id
          WHERE a4.consultant_id = a.consultant_id AND a4.user_id = a.user_id
          ORDER BY m3.created_at DESC
          LIMIT 1
        ) AS last_message_time

      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.consultant_id = ?
      GROUP BY u.id, u.full_name, u.profile_image
      ORDER BY last_message_time DESC;
    `;

    const conversations = await execute(query, [consultantId]);

    // 🧩 Step 4: Handle no results
    if (!conversations || conversations.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No conversations found.",
        data: [],
      });
    }

    // 🧩 Step 5: Send clean, consistent response
    res.status(200).json({
      success: true,
      message: "Conversations fetched successfully.",
      total: conversations.length,
      data: conversations.map((c) => ({
        appointment_id: c.appointment_id,
        user_id: c.user_id,
        user_name: c.user_name,
        user_image: c.user_image,
        last_message: c.last_message || "No messages yet.",
        last_message_time: c.last_message_time,
      })),
    });
  } catch (error) {
    console.error("getConsultantConversations error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
});

consultantRouter.get("/messages/:appointment_id",consultantAuth, async (req, res) => {
  try {
    const { appointment_id } = req.params;
    const { id: consultantId } = req.consultant;

    const [appointment] = await execute("SELECT * FROM appointments WHERE id = ?", [appointment_id]);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (appointment.consultant_id !== consultantId)
      return res.status(403).json({ message: "Unauthorized" });

    const messages = await execute(
      `SELECT id, sender_type, content, created_at 
       FROM messages 
       WHERE appointment_id = ?
       ORDER BY created_at ASC`,
      [appointment_id]
    );

    res.json(messages);
  } catch (error) {
    console.error("getConsultantMessages error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
consultantRouter.post("/sendmessage",consultantAuth, async (req, res) => {
  try {
    const { appointment_id, content } = req.body;
    const { id: consultantId } = req.consultant;

    if (!appointment_id || !content)
      return res.status(400).json({ message: "Invalid data" });

    const [appointment] = await execute("SELECT * FROM appointments WHERE id = ?", [appointment_id]);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (appointment.consultant_id !== consultantId)
      return res.status(403).json({ message: "Unauthorized" });

    await execute(
      `INSERT INTO messages (appointment_id, user_id, consultant_id, sender_type, content, is_read, created_at)
       VALUES (?, ?, ?, 'consultant', ?, 0, NOW())`,
      [appointment_id, appointment.user_id, appointment.consultant_id, content]
    );

    res.json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    console.error("sendConsultantMessage error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = { consultantRouter };