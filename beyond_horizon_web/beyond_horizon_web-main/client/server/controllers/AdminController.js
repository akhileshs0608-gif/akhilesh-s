const jwt = require('jsonwebtoken');
const express = require('express');
const AdminRouter = express.Router();
const bcrypt = require('bcrypt');
const { adminAuth } = require("../middleware/middleware");
const execute = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require('crypto');
const { v4: uuidv4 } = require("uuid");
const { sendEmail } = require('../services/emailService');
const fsp = fs.promises;

const SECURE_DIR = path.join(__dirname, "..", "secure_storage");
if (!fs.existsSync(SECURE_DIR)) fs.mkdirSync(SECURE_DIR);
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY);


const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "consultation_reports/"),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + "-" + unique + ext);
    },
});
const upload = multer({ storage });

const fileuploads = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "application/pdf", "video/mp4"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Unsupported file type"), false);
        }
    }
});

AdminRouter.post('/admin-login', async (req, res) => {
    const { email, password } = req.body;

    try {

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required.' });
        }
        const query = 'SELECT * FROM admin WHERE email = ?';
        const params = [email];
        const result = await execute(query, params);
        if (result.length === 0) {
            return res.status(401).json({ message: 'Email not exist.' });
        }
        const admin = result[0];

        const isPasswordValid = await bcrypt.compare(password, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid password.' });
        }

        const token = jwt.sign({ email, role: 'admin', userId: admin.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
        return res.status(200).json({ message: "Login Successfull", token, admin: { email: admin.email, role: admin.role } });
    } catch (error) {

        console.error('Login error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});














AdminRouter.get('/notifications', async (req, res) => {
    try {
        const rows = await execute(
            `SELECT * FROM notifications WHERE role = 'admin' ORDER BY created_at DESC`
        );

        return res.status(200).json({ success: true, data: rows });
    } catch (err) {
        console.error('Error fetching admin notifications:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch admin notifications.' });
    }
});


AdminRouter.get('/payment-requests', async (req, res) => {
    try {
        const quotes = await execute(`
            SELECT DISTINCT
                q.id as quote_id,
                q.user_id,
                q.status,
                q.created_at,
                CASE
                    WHEN q.status = 'pending' THEN 'Quote Pending'
                    WHEN q.status = 'approved' THEN 'Quote Approved'
                    WHEN q.status = 'rejected' THEN 'Quote Rejected'
                    ELSE 'Quote Completed'
                END as type,
                'Quote Request' as title,
                CONCAT('Quote #', q.id, ' from User #', q.user_id, ' requires admin review') as message,
                DATE_FORMAT(q.created_at, '%b %d, %Y %h:%i %p') as date
            FROM quotes q
            ORDER BY q.created_at DESC
        `);

        const allRequests = quotes.map(quote => ({
            id: quote.quote_id,
            type: quote.type,
            status: quote.status,
            title: quote.title,
            message: quote.message,
            date: quote.date,
            quoteId: quote.quote_id.toString(),
            userId: quote.user_id.toString()
        }));

        return res.status(200).json({ success: true, notifications: allRequests });
    } catch (err) {
        console.error('Error fetching payment requests:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch payment requests.' });
    }
});


AdminRouter.get('/fetch-quote', async (req, res) => {
    const { quoteId } = req.query;

    if (!quoteId) {
        return res.status(400).json({ success: false, message: 'Missing quoteId parameter.' });
    }

    try {
        const [quoteResult] = await execute(`SELECT * FROM quotes WHERE id = ?`, [quoteId]);
        const quote = quoteResult;

        if (quote.length <= 0) {
            return res.status(404).json({ success: false, message: 'Quote not found.' });
        }

        const items = await execute(`
            SELECT qi.*, p.name AS package_name, c.category_name AS category_name
            FROM quote_items qi
            JOIN health_packages p ON p.package_id = qi.package_id
            JOIN health_package_categories c ON c.category_id = qi.category_id
            WHERE qi.quote_id = ? 
        `, [quoteId]);

        return res.status(200).json({ success: true, quote, items });
    } catch (err) {
        console.error('Error fetching quote:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch quote details.' });
    }
});


AdminRouter.post('/quote-approve/:quoteId', async (req, res) => {
    const { quoteId } = req.params;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid or empty items list.' });
    }

    try {
        const updatePromises = items.map(item =>
            execute(`UPDATE quote_items SET price = ?, status = 'quoted' WHERE id = ?`, [
                item.price,
                item.item_id
            ])
        );

        await Promise.all(updatePromises);

        await execute(`UPDATE quotes SET status = 'quoted' WHERE id = ?`, [quoteId]);

        const [quote] = await execute(`SELECT user_id FROM quotes WHERE id = ?`, [quoteId]);

        await sendNotification({
            role: 'user',
            category: "Quote",
            userId: quote.user_id,
            title: 'Quote Approved',
            description: `Your quote (ID: ${quoteId}) has been approved. Please review and proceed to payment.`,
            route: `/OrderCheckout`
        });

        return res.status(200).json({ success: true, message: 'Quote approved and user notified.' });
    } catch (err) {
        console.error('Error approving quote:', err);
        return res.status(500).json({ success: false, message: 'Failed to approve quote.' });
    }
});


AdminRouter.post('/quote-reject/:quoteId', async (req, res) => {
    const { quoteId } = req.params;

    if (!quoteId) {
        return res.status(400).json({ success: false, message: 'Missing quoteId in request.' });
    }

    try {
        await execute(`UPDATE quotes SET status = 'rejected' WHERE id = ?`, [quoteId]);

        const [quote] = await execute(`SELECT user_id FROM quotes WHERE id = ?`, [quoteId]);

        await sendNotification({
            role: 'user',
            category: "Quote",
            userId: quote.user_id,
            title: 'Quote Rejected',
            description: `Your quote (ID: ${quoteId}) has been rejected by the admin.`,
            route: `/user/cart-page`
        });

        return res.status(200).json({ success: true, message: 'Quote rejected and user notified.' });
    } catch (err) {
        console.error('Error rejecting quote:', err);
        return res.status(500).json({ success: false, message: 'Failed to reject quote.' });
    }
});

AdminRouter.get('/users', adminAuth, async (req, res) => {
    try {
        // Extract query parameters with defaults
        const {
            page = 1,
            limit = 10,
            search = '',
            sortBy = 'created_at',
            sortOrder = 'DESC',
            country = '',
            state = ''
        } = req.query;

        // Validation for pagination parameters
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        if (pageNum < 1 || isNaN(pageNum)) {
            return res.status(400).json({
                success: false,
                message: 'Page number must be a positive integer'
            });
        }

        if (limitNum < 1 || limitNum > 100 || isNaN(limitNum)) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100'
            });
        }

        // Validation for sortBy parameter (only allow specific columns)
        const allowedSortColumns = ['id', 'full_name', 'email', 'phone', 'country', 'state', 'birth_date', 'kit_number', 'created_at'];
        if (!allowedSortColumns.includes(sortBy)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sort column. Allowed columns: ' + allowedSortColumns.join(', ')
            });
        }

        // Validation for sort order
        const validSortOrders = ['ASC', 'DESC'];
        if (!validSortOrders.includes(sortOrder.toUpperCase())) {
            return res.status(400).json({
                success: false,
                message: 'Sort order must be ASC or DESC'
            });
        }

        // Calculate offset for pagination
        const offset = (pageNum - 1) * limitNum;

        // Build the WHERE clause for search and filters
        let whereConditions = [];
        let queryParams = [];

        // Search functionality (searches in full_name, email, phone, kit_number)
        if (search.trim()) {
            whereConditions.push(`(
                full_name LIKE ? OR 
                email LIKE ? OR 
                phone LIKE ? OR 
                kit_number LIKE ?
            )`);
            const searchTerm = `%${search.trim()}%`;
            queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
        }

        // Country filter
        if (country.trim()) {
            whereConditions.push('country = ?');
            queryParams.push(country.trim());
        }

        // State filter
        if (state.trim()) {
            whereConditions.push('state = ?');
            queryParams.push(state.trim());
        }

        const whereClause = whereConditions.length > 0
            ? `WHERE ${whereConditions.join(' AND ')}`
            : '';

        // Query to get total count for pagination
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM users 
            ${whereClause}
        `;

        // Main query to get users data
        const dataQuery = `
            SELECT 
                id,
                full_name,
                email,
                phone,
                country,
                state,
                birth_date,
                kit_number,
                created_at,
                whatsappNumber
            FROM users 
            ${whereClause}
            ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
            LIMIT ? OFFSET ?
        `;

        // Execute count query
        const countResult = await execute(countQuery, queryParams);
        const totalRecords = countResult[0].total;

        // Execute main data query
        const dataParams = [...queryParams, limitNum, offset];
        const users = await execute(dataQuery, dataParams);

        // Calculate pagination metadata
        const totalPages = Math.ceil(totalRecords / limitNum);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        // Response with pagination metadata
        return res.status(200).json({
            success: true,
            data: users,
            pagination: {
                currentPage: pageNum,
                totalPages,
                totalRecords,
                limit: limitNum,
                hasNextPage,
                hasPrevPage
            },
            filters: {
                search: search || null,
                country: country || null,
                state: state || null,
                sortBy,
                sortOrder: sortOrder.toUpperCase()
            }
        });

    } catch (err) {
        console.error('Error fetching users:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch users data.'
        });
    }
});
AdminRouter.get('/contacts', async (req, res) => {
    try {
        // Extract query parameters with defaults
        const {
            page = 1,
            limit = 10,
            search = '',
            sortBy = 'created_at',
            sortOrder = 'DESC'
        } = req.query;

        // Validation for pagination parameters
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        if (pageNum < 1 || isNaN(pageNum)) {
            return res.status(400).json({
                success: false,
                message: 'Page number must be a positive integer'
            });
        }

        if (limitNum < 1 || limitNum > 100 || isNaN(limitNum)) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100'
            });
        }

        // Validation for sortBy parameter (only allow specific columns)
        const allowedSortColumns = ['id', 'name', 'mobile', 'email', 'message', 'created_at'];
        if (!allowedSortColumns.includes(sortBy)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sort column. Allowed columns: ' + allowedSortColumns.join(', ')
            });
        }

        // Validation for sort order
        const validSortOrders = ['ASC', 'DESC'];
        if (!validSortOrders.includes(sortOrder.toUpperCase())) {
            return res.status(400).json({
                success: false,
                message: 'Sort order must be ASC or DESC'
            });
        }

        // Calculate offset for pagination
        const offset = (pageNum - 1) * limitNum;

        // Build the WHERE clause for search
        let whereConditions = [];
        let queryParams = [];

        // Search functionality (searches in name, mobile, email, message)
        if (search.trim()) {
            whereConditions.push(`(
                name LIKE ? OR 
                mobile LIKE ? OR 
                email LIKE ? OR 
                message LIKE ?
            )`);
            const searchTerm = `%${search.trim()}%`;
            queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
        }

        const whereClause = whereConditions.length > 0
            ? `WHERE ${whereConditions.join(' AND ')}`
            : '';

        // Query to get total count for pagination
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM contacts 
            ${whereClause}
        `;

        // Main query to get contacts data - FIXED: removed trailing comma
        const dataQuery = `
            SELECT 
                id,
                name,
                mobile,
                email,
                message
            FROM contacts 
            ${whereClause}
            ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
            LIMIT ? OFFSET ?
        `;

        // Execute count query
        const countResult = await execute(countQuery, queryParams);
        const totalRecords = countResult[0].total;

        // Execute main data query
        const dataParams = [...queryParams, limitNum, offset];
        const contacts = await execute(dataQuery, dataParams);

        // Calculate pagination metadata
        const totalPages = Math.ceil(totalRecords / limitNum);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        // Response with pagination metadata
        return res.status(200).json({
            success: true,
            data: contacts,
            pagination: {
                currentPage: pageNum,
                totalPages,
                totalRecords,
                limit: limitNum,
                hasNextPage,
                hasPrevPage
            },
            filters: {
                search: search || null,
                sortBy,
                sortOrder: sortOrder.toUpperCase()
            }
        });

    } catch (err) {
        console.error('Error fetching contacts:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch contacts data.'
        });
    }
});

AdminRouter.get('/consultations', async (req, res) => {
    try {
        // Extract query parameters with defaults
        const {
            page = 1,
            limit = 10,
            search = '',
            sortBy = 'created_at',
            sortOrder = 'DESC'
        } = req.query;

        // Validation for pagination parameters
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        if (pageNum < 1 || isNaN(pageNum)) {
            return res.status(400).json({
                success: false,
                message: 'Page number must be a positive integer'
            });
        }

        if (limitNum < 1 || limitNum > 100 || isNaN(limitNum)) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100'
            });
        }

        // Allowed columns for sorting
        const allowedSortColumns = [
            'id',
            'Name',
            'Email',
            'Country',
            'Phonenumber',
            'Health',
            'Mode',
            'Message',
            'created_at'
        ];

        if (!allowedSortColumns.includes(sortBy)) {
            return res.status(400).json({
                success: false,
                message:
                    'Invalid sort column. Allowed columns: ' +
                    allowedSortColumns.join(', ')
            });
        }

        // Validation for sort order
        const validSortOrders = ['ASC', 'DESC'];
        if (!validSortOrders.includes(sortOrder.toUpperCase())) {
            return res.status(400).json({
                success: false,
                message: 'Sort order must be ASC or DESC'
            });
        }

        // Calculate offset for pagination
        const offset = (pageNum - 1) * limitNum;

        // Build the WHERE clause for search
        let whereConditions = [];
        let queryParams = [];

        // Search functionality across multiple columns
        if (search.trim()) {
            whereConditions.push(`(
                Name LIKE ? OR 
                Email LIKE ? OR 
                Country LIKE ? OR 
                Phonenumber LIKE ? OR
                Health LIKE ? OR
                Mode LIKE ? OR
                Message LIKE ?
            )`);
            const searchTerm = `%${search.trim()}%`;
            queryParams.push(
                searchTerm,
                searchTerm,
                searchTerm,
                searchTerm,
                searchTerm,
                searchTerm,
                searchTerm
            );
        }

        const whereClause = whereConditions.length > 0
            ? `WHERE ${whereConditions.join(' AND ')}`
            : '';

        // Query to get total count for pagination
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM consultation
            ${whereClause}
        `;

        // Main query to fetch consultation data
        const dataQuery = `
            SELECT 
                id,
                Name,
                Email,
                Country,
                Phonenumber,
                Health,
                Mode,
                Message,
                created_at
            FROM consultation
            ${whereClause}
            ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
            LIMIT ? OFFSET ?
        `;

        // Execute count query
        const countResult = await execute(countQuery, queryParams);
        const totalRecords = countResult[0].total;

        // Execute data query
        const dataParams = [...queryParams, limitNum, offset];
        const consultations = await execute(dataQuery, dataParams);

        // Calculate pagination metadata
        const totalPages = Math.ceil(totalRecords / limitNum);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        // Send response
        return res.status(200).json({
            success: true,
            data: consultations,
            pagination: {
                currentPage: pageNum,
                totalPages,
                totalRecords,
                limit: limitNum,
                hasNextPage,
                hasPrevPage
            },
            filters: {
                search: search || null,
                sortBy,
                sortOrder: sortOrder.toUpperCase()
            }
        });
    } catch (err) {
        console.error('Error fetching consultations:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch consultations data.'
        });
    }
});

AdminRouter.delete('/consultations/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Validate id
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid consultation ID',
            });
        }

        // Check if the consultation exists
        const checkQuery = `SELECT * FROM consultation WHERE id = ?`;
        const consultation = await execute(checkQuery, [id]);

        if (consultation.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found',
            });
        }

        // Delete the consultation
        const deleteQuery = `DELETE FROM consultation WHERE id = ?`;
        await execute(deleteQuery, [id]);

        return res.status(200).json({
            success: true,
            message: 'Consultation deleted successfully',
        });
    } catch (err) {
        console.error('Error deleting consultation:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete consultation',
        });
    }
});




AdminRouter.post('/createAppointment', async (req, res) => {
    try {
        const { name, email, appointment_date, appointment_time, timezone, meeting_link, category } = req.body;
        
        if (!name || !email || !appointment_date || !appointment_time || !timezone || !meeting_link || !category) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const clash = await execute(
            `SELECT id FROM appointments WHERE appointment_date = ? AND appointment_time = ? AND category = ?`,
            [appointment_date, appointment_time, category]
        );
        if (clash.length > 0) {
            return res.status(400).json({ success: false, message: 'This slot already exists' });
        }

        await execute(
            `INSERT INTO appointments (name, email, appointment_date, appointment_time, timezone, meeting_link, status, category)
             VALUES (?, ?, ?, ?, ?, ?, 'available', ?)`,
            [name, email, appointment_date, appointment_time, timezone, meeting_link, category]
        );

        return res.status(201).json({ success: true, message: 'Appointment slot created successfully' });
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({ success: false, message: 'Error creating appointment' });
    }
});

AdminRouter.get('/getAppointments', async (req, res) => {
    try {
        const { category } = req.query;

        const rows = await execute(
            `SELECT 
                a.id, 
                a.appointment_date, 
                a.appointment_time, 
                a.timezone, 
                a.meeting_link, 
                a.status, 
                a.cancel_reason, 
                a.category,
                u.full_name AS name, 
                u.email,
                f.id AS file_id,
                f.original_name AS file_name,
                f.mime_type,
                f.size_bytes,
                f.created_at AS file_uploaded_at
            FROM appointments a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN consultation_reports cr ON cr.appointment_id = a.id
            LEFT JOIN files f ON f.id = cr.file_id
            WHERE a.category = ?
            ORDER BY a.appointment_date ASC, a.appointment_time ASC`,
            [category]
        );

        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching appointments' });
    }
});

AdminRouter.put('/editAppointment/:id', async (req, res) => {
    try {
        const { appointment_date, appointment_time } = req.body;
        const { id } = req.params;

        const slot = await execute(`SELECT status FROM appointments WHERE id = ?`, [id]);
        if (slot.length === 0) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        if (slot[0].status !== 'available') {
            return res.status(400).json({ success: false, message: 'Cannot edit booked or cancelled appointments' });
        }

        await execute(
            `UPDATE appointments SET appointment_date = ?, appointment_time = ? WHERE id = ?`,
            [appointment_date, appointment_time, id]
        );

        return res.status(200).json({ success: true, message: 'Appointment updated successfully' });
    } catch (error) {
        console.error('Error editing appointment:', error);
        res.status(500).json({ success: false, message: 'Error editing appointment' });
    }
});

AdminRouter.put('/cancelAppointment/:id', async (req, res) => {
    try {
        const { reason } = req.body;
        const { id } = req.params;

        if (!reason) {
            return res.status(400).json({ success: false, message: 'Cancellation reason is required' });
        }

        await execute(
            `UPDATE appointments SET status = 'cancelled', cancel_reason = ? WHERE id = ?`,
            [reason, id]
        );

        return res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        res.status(500).json({ success: false, message: 'Error cancelling appointment' });
    }
});

AdminRouter.delete('/deleteAppointment/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const slot = await execute(`SELECT status FROM appointments WHERE id = ?`, [id]);
        if (slot.length === 0) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        if (slot[0].status !== 'available') {
            return res.status(400).json({ success: false, message: 'Can only delete available appointments' });
        }

        await execute(`DELETE FROM appointments WHERE id = ?`, [id]);

        return res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
    } catch (error) {
        console.error('Error deleting appointment:', error);
        res.status(500).json({ success: false, message: 'Error deleting appointment' });
    }
});

AdminRouter.get('/getConsultations', async (req, res) => {
    try {
        let { page = 1, limit = 10, search = '', sortBy = 'appointment_date', sortOrder = 'DESC' } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;
        const allowedSortFields = ['appointment_date', 'name', 'email'];
        if (!allowedSortFields.includes(sortBy)) sortBy = 'appointment_date';
        if (!['ASC', 'DESC'].includes(sortOrder.toUpperCase())) sortOrder = 'DESC';

        const searchParam = `%${search}%`;
        const whereClause = search ? 'WHERE (u.full_name LIKE ? OR u.email LIKE ?)' : '';
        const params = search ? [searchParam, searchParam] : [];

        const rows = await execute(
            `SELECT 
                a.id, a.appointment_date, a.appointment_time, a.timezone, 
                a.meeting_link, a.status, a.cancel_reason, a.category,
                a.name AS name, u.email, a.user_id, u.kit_number
            FROM appointments a
            LEFT JOIN users u ON a.user_id = u.id
            ${whereClause}
            ORDER BY ${sortBy} ${sortOrder}
            LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        const countResult = await execute(
            `SELECT COUNT(*) as total 
            FROM appointments a
            LEFT JOIN users u ON a.user_id = u.id
            ${whereClause}`,
            params
        );
        const total = countResult[0].total;

        res.status(200).json({ success: true, data: rows, total });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching appointments' });
    }
});

AdminRouter.put('/updateAppointmentStatus/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const validStatuses = ['available', 'booked', 'completed', 'cancelled', 'expired'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const slot = await execute(`SELECT id FROM appointments WHERE id = ?`, [id]);
        if (slot.length === 0) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        await execute(
            `UPDATE appointments SET status = ? WHERE id = ?`,
            [status, id]
        );

        return res.status(200).json({ success: true, message: 'Status updated successfully' });
    } catch (error) {
        console.error('Error updating appointment status:', error);
        res.status(500).json({ success: false, message: 'Error updating status' });
    }
});

AdminRouter.post('/uploadReport/:id', fileuploads.single('file'), async (req, res) => {
    try {
        const { id } = req.params;
        const { notes, visible, notify, user_id, kit_number } = req.body;
        console.log(req.body);

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'File is required' });
        }

        const slot = await execute(`SELECT id FROM appointments WHERE id = ?`, [id]);
        if (slot.length === 0) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        const { iv, enc, tag } = encryptBuffer(req.file.buffer);
        const storedName = uuidv4();
        const filePath = path.join(SECURE_DIR, storedName);
        await fsp.writeFile(filePath, enc);

        const fileResult = await execute(
            `INSERT INTO files 
                (user_id, kit_number, category, original_name, stored_name, mime_type, size_bytes, iv, auth_tag)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                kit_number,
                "consultant",
                req.file.originalname,
                storedName,
                req.file.mimetype,
                req.file.size,
                iv,
                tag,
            ]
        );

        const fileId = fileResult.insertId;

        await execute(
            `INSERT INTO consultation_reports (appointment_id, file_id, notes, visible, notify)
             VALUES (?, ?, ?, ?, ?)`,
            [id, fileId, notes, visible, notify]
        );

        if (notify === "yes" || notify === "1" || notify === true) {
           await sendNotification({
                role: "user",
                category: "new report uploaded",// Match frontend category
                userId: user_id,
                title: "Consultation Report Uploaded",
                description: `A consultation report has been uploaded for your appointment (ID: ${id}).`,
                route: `/user/AppointmentDetails/${id}`,
            });
        }

        return res.status(200).json({ success: true, message: 'Report uploaded successfully', file_id: fileId });
    } catch (error) {
        console.error('Error uploading report:', error);
        res.status(500).json({ success: false, message: 'Error uploading report' });
    }
});


AdminRouter.get('/getReport/:appointmentId', async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const reports = await execute(
            `SELECT 
                cr.id AS report_id, 
                cr.notes, 
                cr.visible, 
                cr.notify,
                f.id AS file_id,
                f.original_name AS file_name,
                f.mime_type,
                f.size_bytes,
                f.created_at AS uploaded_at
            FROM consultation_reports cr
            LEFT JOIN files f ON cr.file_id = f.id
            WHERE cr.appointment_id = ?`,
            [appointmentId]
        );

        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        console.error('Error fetching report:', error);
        res.status(500).json({ success: false, message: 'Error fetching report' });
    }
});


AdminRouter.post('/bookAppointment', async (req, res) => {
    try {
        const { user_id, appointment_id } = req.body;

        if (!user_id || !appointment_id) {
            return res.status(400).json({ success: false, message: 'user_id and appointment_id are required' });
        }

        const slot = await execute(`SELECT * FROM appointments WHERE id = ?`, [appointment_id]);
        if (slot.length === 0) {
            return res.status(404).json({ success: false, message: 'Slot not found' });
        }

        if (slot[0].status !== 'available') {
            return res.status(400).json({ success: false, message: 'This slot is already booked or cancelled' });
        }

        await execute(
            `UPDATE appointments SET user_id = ?, status = 'booked' WHERE id = ?`,
            [user_id, appointment_id]
        );

        return res.status(200).json({ success: true, message: 'Appointment booked successfully' });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ success: false, message: 'Error booking appointment' });
    }
});





AdminRouter.get('/users/suggestions', async (req, res) => {
    try {
        const { query = '' } = req.query;

        // If there's no query, return empty result
        if (!query.trim()) {
            return res.status(200).json({ success: true, data: [] });
        }

        // Build WHERE clause for partial search
        const searchTerm = `%${query.trim()}%`;

        const suggestionQuery = `
            SELECT 
                id,
                full_name,
                email,
                phone
            FROM users
            WHERE 
                full_name LIKE ? OR
                email LIKE ? OR
                phone LIKE ?
            ORDER BY created_at DESC
            LIMIT 10
        `;

        const suggestions = await execute(suggestionQuery, [
            searchTerm,
            searchTerm,
            searchTerm
        ]);

        return res.status(200).json({
            success: true,
            data: suggestions
        });

    } catch (err) {
        console.error('Error fetching user suggestions:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user suggestions.'
        });
    }
});

AdminRouter.delete('/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid contact ID provided'
            });
        }

        // Check if the contact exists
        const checkQuery = `SELECT id FROM contacts WHERE id = ?`;
        const existing = await execute(checkQuery, [id]);

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }

        // Delete the contact
        const deleteQuery = `DELETE FROM contacts WHERE id = ?`;
        const result = await execute(deleteQuery, [id]);

        if (result.affectedRows === 0) {
            return res.status(500).json({
                success: false,
                message: 'Failed to delete contact'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Contact deleted successfully'
        });

    } catch (err) {
        console.error('Error deleting contact:', err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while deleting the contact'
        });
    }
});

const sendNotification = async ({ role, category, userId, title, description, route }) => {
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
AdminRouter.get("/transactions", async (req, res) => {
    try {
        const rows = await execute(`SELECT id, quote_id, payment_intent_id, amount, currency, status, provider, created_at  FROM transactions  ORDER BY created_at DESC`);
        res.json({ success: true, data: rows, });
    } catch (err) {
        console.error("Error fetching transactions:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

AdminRouter.get("/get-uploaded-files", async (req, res) => {
    try {
        const { id: userId } = req.query;

        const rows = await execute(
            "SELECT id, category, original_name, mime_type, size_bytes, created_at FROM files WHERE user_id = ? ORDER BY created_at DESC",
            [userId]
        );

        if (!rows || rows.length === 0) {
            return res.status(404).json({ success: false, message: "No files found" });
        }

        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error("Error fetching files:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error. Please try again later.",
            error: error.message
        });
    }
});

AdminRouter.get("/files/:id/download", adminAuth, async (req, res) => {
    try {
        const { id: userId, kit_number } = req.query;
        const fileId = req.params.id;

        console.log('Request params:', { fileId, userId, kit_number });

        if (!userId) {
            return res.status(400).json({ message: "Missing userId  in query parameters" });
        }

        const rows = await execute("SELECT * FROM files WHERE id = ? LIMIT 1", [fileId]);
        if (!rows.length) {
            console.log('File not found in database for id:', fileId);
            return res.json({ message: "File not found in database" });
        }

        const file = rows[0];
        console.log('File record:', file);

        // Validate user_id and kit_number
        if (String(file.user_id) !== String(userId)) {
            console.log('Validation failed:', {
                file_user_id: file.user_id,
                userId,
                file_kit_number: file.kit_number,
                kit_number,
            });
            return res.status(403).json({ message: "Unauthorized: Invalid user or kit number" });
        }

        // Construct file path
        const fullPath = path.join(process.env.SECURE_DIR || './secure_storage', file.stored_name);
        console.log('Checking file at path:', fullPath);

        // Check if file exists
         if (!fs.existsSync(fullPath)) {
            console.log('File does not exist at path:', fullPath);
            return res.status(410).json({ message: "File missing on server" });
        }

        // Read encrypted file
        const encryptedData = await fs.promises.readFile(fullPath);
        
        // Get encryption parameters from database
        const iv = Buffer.from(file.iv, 'hex'); 
        const authTag = Buffer.from(file.auth_tag, 'hex'); 
        
        console.log('IV from DB (hex):', file.iv);
        console.log('IV buffer length:', iv.length);
        console.log('Auth tag from DB (hex):', file.auth_tag);
        console.log('Auth tag buffer length:', authTag.length);
        
        const decipher = crypto.createDecipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
        decipher.setAuthTag(authTag);
        
        // Decrypt
        let decrypted;
        try {
            decrypted = Buffer.concat([
                decipher.update(encryptedData),
                decipher.final()
            ]);
        } catch (decryptError) {
            console.error('Decryption error:', decryptError);
            return res.status(500).json({ message: "Decryption failed" });
        }

        // Set headers
        res.setHeader("Content-Type", file.mime_type);
        res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(file.original_name)}"`);
        res.setHeader("Content-Length", decrypted.length);
        
        // Send the decrypted file
        res.send(decrypted);
    } catch (error) {
        console.error("Error fetching the reports:", error);
        res.status(500).json({ message: "Server error while fetching file" });
    }
});

function decryptStream(readPath, iv, tag, res) {
    const decipher = crypto.createDecipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
    decipher.setAuthTag(tag);
    const rs = fs.createReadStream(readPath);
    rs.on("error", () => res.status(500).end());
    rs.pipe(decipher).pipe(res);
}




AdminRouter.get('/get-users-by-id', adminAuth, async (req, res) => {
    try {

        const { email } = req.query;

        const dataQuery = `SELECT id, full_name, email, phone, country, state, birth_date, kit_number,referral_code, created_at FROM users WHERE email = ?`;
        const users = await execute(dataQuery, [email]);

        return res.status(200).json({
            success: true,
            data: users,
        });

    } catch (err) {
        console.error('Error fetching user data :', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user data.'
        });
    }
});
AdminRouter.put('/edit-user-details', adminAuth, async (req, res) => {
  try {
    const { id, kit_number, whatsappNumber } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "User ID is required."
      });
    }

    let fields = [];
    let values = [];

    // 🔹 Handle kit_number safely
    if (kit_number !== undefined) {
      const sanitizedKit = kit_number === "" ? null : kit_number;

      // Check uniqueness only if kit_number is provided and not null
      if (sanitizedKit) {
        const existingKit = await execute(
          `SELECT id FROM users WHERE kit_number = ? AND id != ?`,
          [sanitizedKit, id]
        );

        if (existingKit.length > 0) {
          return res.status(400).json({
            success: false,
            message: "Kit number already assigned to another user."
          });
        }
      }

      fields.push("kit_number = ?");
      values.push(sanitizedKit);
    }

    if (whatsappNumber !== undefined) {
      fields.push("whatsappNumber = ?");
      values.push(whatsappNumber);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields to update."
      });
    }

    values.push(id);

    const updateQuery = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    const result = await execute(updateQuery, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found or no changes made."
      });
    }

    return res.status(200).json({
      success: true,
      message: "User details updated successfully."
    });

  } catch (err) {
    console.error("Error updating user details:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update user details."
    });
  }
});




AdminRouter.get("/get-user-questionnaire", adminAuth, async (req, res) => {
    try {
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(400).json({ success: false, message: "User ID is required", });
        }

        const sections = await execute("SELECT * FROM sections ORDER BY id ASC");
        const questions = await execute("SELECT * FROM questions ORDER BY id ASC");
        const options = await execute("SELECT * FROM options ORDER BY id ASC");

        const answers = await execute(
            "SELECT question_id, answer_text FROM user_answers WHERE user_id = ?",
            [user_id]
        );

        const userAnswers = {};
        answers.forEach((ans) => {
            userAnswers[ans.question_id] = ans.answer_text;
        });

        const sectionData = sections.map((section) => {
            const sectionQuestions = questions
                .filter((q) => q.section_id === section.id)
                .map((q) => ({
                    id: q.id,
                    question_text: q.question_text,
                    options: options.filter((opt) => opt.question_id === q.id),
                    user_answer: userAnswers[q.id] || null,
                }));

            return { id: section.id, title: section.title, questions: sectionQuestions, };
        });

        res.status(200).json({
            success: true,
            data: { sections: sectionData, answers: answers, },
        });
    } catch (error) {
        console.error("Error fetching user questionnaire:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch questionnaire data",
            error: error.message,
        });
    }
});
AdminRouter.get("/get-user-booked-kits", adminAuth, async (req, res) => {
    try {
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required",
            });
        }

        // Get quotes for the user
        const quotes = await execute(
            "SELECT id AS quote_id, status, created_at FROM quotes WHERE user_id = ? ORDER BY created_at DESC",
            [user_id]
        );

        if (quotes.length === 0) {
            return res.status(200).json({
                success: true,
                data: [],
                message: "No booked kits found for this user.",
            });
        }

        const quoteIds = quotes.map(q => q.quote_id);
        
        // Create placeholders for IN clause
        const placeholders = quoteIds.map(() => '?').join(',');
        
        // Get quote items with price (if exists in quote_items)
        const quoteItems = await execute(
            `SELECT id, quote_id, package_id, price, status, created_at 
             FROM quote_items 
             WHERE quote_id IN (${placeholders})`,
            quoteIds
        );

        if (quoteItems.length === 0) {
            return res.status(200).json({
                success: true,
                data: [],
                message: "No booked kits found for this user.",
            });
        }

        const packageIds = quoteItems.map(item => item.package_id);
        const packagePlaceholders = packageIds.map(() => '?').join(',');
        
        // Get packages with prices
        const packages = await execute(
            `SELECT package_id, name, description, features, sale_price, original_price, discount
             FROM health_packages 
             WHERE package_id IN (${packagePlaceholders})`,
            packageIds
        );

        // Get transactions to see actual paid amount
        const transactions = await execute(
            `SELECT quote_id, amount, currency, status 
             FROM transactions 
             WHERE quote_id IN (${placeholders})`,
            quoteIds
        );

        // Robust JSON parsing function
        const parseFeatures = (features) => {
            if (!features) return [];
            
            if (Array.isArray(features)) return features;
            
            if (typeof features === 'string') {
                try {
                    return JSON.parse(features);
                } catch (error) {
                    return [features];
                }
            }
            
            return [];
        };

        // Helper function to format price
        const formatPrice = (amount) => {
            if (!amount || amount === 0) return '₹0.00';
            return `₹${parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
        };

        // Helper function to format date
        const formatDate = (dateString) => {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        };

        // Process the data
        const finalData = quoteItems.map(item => {
            const pkg = packages.find(p => p.package_id === item.package_id) || {};
            const quote = quotes.find(q => q.quote_id === item.quote_id);
            const transaction = transactions.find(t => t.quote_id === item.quote_id);
            
            // Determine the actual price
            // Priority: 1. Transaction amount, 2. Item price, 3. Package sale price, 4. Package original price
            let finalPrice = 0;
            let priceSource = 'default';
            
            if (transaction && transaction.amount && transaction.amount > 0) {
                finalPrice = transaction.amount;
                priceSource = 'transaction';
            } else if (item.price && item.price > 0) {
                finalPrice = item.price;
                priceSource = 'quote_item';
            } else if (pkg.sale_price && pkg.sale_price > 0) {
                finalPrice = pkg.sale_price;
                priceSource = 'package_sale';
            } else if (pkg.original_price && pkg.original_price > 0) {
                finalPrice = pkg.original_price;
                priceSource = 'package_original';
            }
            
            // Calculate discount if applicable
            let discountAmount = 0;
            let discountPercentage = 0;
            
            if (pkg.original_price > 0 && pkg.sale_price > 0 && pkg.original_price > pkg.sale_price) {
                discountAmount = pkg.original_price - pkg.sale_price;
                discountPercentage = Math.round((discountAmount / pkg.original_price) * 100);
            }
            
            // Map payment status
            const paymentStatusMap = {
                'dna_sequencing': 'DNA Sequencing',
                'report_ready': 'Report Ready',
                'kit_ordered': 'Kit Ordered',
                'kit_registered': 'Kit Registered',
                'kit_received': 'Kit Received',
                'paid': 'Paid',
                'processing': 'Processing',
                'pending': 'Pending'
            };
            
            const displayPaymentStatus = paymentStatusMap[quote?.status] || quote?.status || 'Unknown';
            console.log(formatDate(item.created_at))
            return {
                quote_id: item.quote_id,
                package_id: item.package_id,
                package_name: pkg.name || "Unknown Package",
                description: pkg.description || "",
                features: parseFeatures(pkg.features),
                price: formatPrice(finalPrice),
                price_numeric: finalPrice,
                price_source: priceSource,
                discount: pkg.discount || null,
                discount_amount: discountAmount > 0 ? formatPrice(discountAmount) : null,
                discount_percentage: discountPercentage > 0 ? `${discountPercentage}%` : null,
                original_price: pkg.original_price > 0 ? formatPrice(pkg.original_price) : null,
                sale_price: pkg.sale_price > 0 ? formatPrice(pkg.sale_price) : null,
                status: item.status,
                payment_status: displayPaymentStatus,
                booked_on: formatDate(item.created_at),
                raw_booked_date: item.created_at,
                transaction_info: transaction ? {
                    amount: formatPrice(transaction.amount),
                    currency: transaction.currency || 'INR',
                    status: transaction.status
                } : null
            };
        });

        res.status(200).json({
            success: true,
            data: finalData,
            total: finalData.length
        });

    } catch (error) {
        console.error("Error fetching booked kits:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch booked kits",
            error: error.message,
        });
    }
});
// PUT /api/admin/update-quote-status/:quoteId
AdminRouter.put("/getStatus/:quoteId", adminAuth, async (req, res) => {
    const { quoteId } = req.params;
    const { status } = req.body;

    try {
        // 1. First, get the current quote to check file_id
        const [quoteRows] = await pool.execute(
            "SELECT * FROM quotes WHERE id = ?",
            [quoteId]
        );

        if (quoteRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Quote not found"
            });
        }

        const currentQuote = quoteRows[0];
        const currentFileId = currentQuote.file_id;

        // 2. If trying to update to report_ready, check file_id
        if (status === 'report_ready') {
            if (!currentFileId) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot update status to 'report_ready'. Please upload a file first (file_id is required)."
                });
            }

            // Optional: Also verify the file exists in files table
            const [fileRows] = await pool.execute(
                "SELECT id FROM files WHERE id = ?",
                [currentFileId]
            );

            if (fileRows.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "File not found. Please upload a valid file first."
                });
            }
        }

        // 3. Update the status
        await pool.execute(
            "UPDATE quotes SET status = ? WHERE id = ?",
            [status, quoteId]
        );

        // 4. If status is being updated to report_ready, also update test_status for the user
        if (status === 'report_ready') {
            await pool.execute(
                "UPDATE users SET test_status = 'report_ready' WHERE id = ?",
                [currentQuote.user_id]
            );
        }

        res.json({
            success: true,
            message: `Quote status updated to ${status} successfully`
        });

    } catch (error) {
        console.error("Error updating quote status:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
});

AdminRouter.get("/get-paid-quotes", adminAuth, async (req, res) => {
    try {
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required",
            });
        }

        const validPaidStatuses = [
            "paid",
            "processing",
            "shipped",
            "delivered",
            "kit_ordered",
            "kit_registered",
            "kit_received",
            "dna_sequencing",
            "report_ready"
        ];

        // Fetch all quotes with "paid-like" statuses
        const quotes = await execute(
            `SELECT q.id AS quote_id, q.status, q.file_id, q.created_at,
                    qi.price, hp.name AS package_name, hp.description,
                    f.original_name AS file_name, f.created_at AS file_uploaded_at
             FROM quotes q
             INNER JOIN quote_items qi ON q.id = qi.quote_id
             INNER JOIN health_packages hp ON qi.package_id = hp.package_id
             LEFT JOIN files f ON q.file_id = f.id
             WHERE q.user_id = ?
             AND q.status IN (${validPaidStatuses.map(() => "?").join(", ")})
             ORDER BY q.created_at DESC`,
            [user_id, ...validPaidStatuses]
        );

        // Group packages under their respective quotes
        const groupedQuotes = Object.values(
            quotes.reduce((acc, row) => {
                if (!acc[row.quote_id]) {
                    acc[row.quote_id] = {
                        quote_id: row.quote_id,
                        status: row.status,
                        file_id: row.file_id,
                        file_name: row.file_name,
                        file_uploaded_at: row.file_uploaded_at,
                        created_at: row.created_at,
                        packages: [],
                    };
                }

                acc[row.quote_id].packages.push({
                    name: row.package_name,
                    description: row.description,
                    price: row.price,
                });

                return acc;
            }, {})
        );

        return res.status(200).json({
            success: true,
            data: groupedQuotes,
        });
    } catch (error) {
        console.error("Error fetching paid quotes:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch paid quotes",
            error: error.message,
        });
    }
});


AdminRouter.post("/upload-dna-file", adminAuth, fileuploads.single("dnaFile"), async (req, res) => {
    try {
        const { quote_id, user_id, kit_number } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        if (!quote_id) {
            return res.status(400).json({ success: false, message: "Quote ID is required" });
        }

        // 🔹 Check if the quote already has a file
        const [quote] = await execute(`SELECT file_id FROM quotes WHERE id = ?`, [quote_id]);

        // 🔹 Encrypt and store new file
        const { iv, enc, tag } = encryptBuffer(req.file.buffer);
        const storedName = uuidv4();
        const filePath = path.join(SECURE_DIR, storedName);
        await fsp.writeFile(filePath, enc);

        const result = await execute(
            `INSERT INTO files 
                (user_id, kit_number, category, original_name, stored_name, mime_type, size_bytes, iv, auth_tag)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                kit_number,
                "dna",
                req.file.originalname,
                storedName,
                req.file.mimetype,
                req.file.size,
                iv,
                tag,
            ]
        );

        const fileId = result.insertId;

        // 🔹 Update quote with new file
        await execute(`UPDATE quotes SET file_id = ? WHERE id = ?`, [fileId, quote_id]);

        // 🔹 If old file exists → delete it
        if (quote?.file_id) {
            const [oldFile] = await execute(`SELECT stored_name FROM files WHERE id = ?`, [quote.file_id]);
            if (oldFile) {
                const oldPath = path.join(SECURE_DIR, oldFile.stored_name);
                try {
                    await fsp.unlink(oldPath); // delete file from disk
                } catch (err) {
                    console.warn("Old file not found, skipping deletion:", err.message);
                }

                await execute(`DELETE FROM files WHERE id = ?`, [quote.file_id]); // delete record from DB
            }
        }

        // 🔹 Notifications
        await sendNotification({
            role: "user",
            category: "new report uploaded", // Match frontend category
            userId: user_id,
            title: "DNA Report Uploaded",
            description: `Your DNA report for kit ${kit_number} (Quote ID: ${quote_id}) has been uploaded and is ready for viewing.`,
            route: `/user/MyReports`,
        });

        await sendNotification({
            role: "admin",
            category: "new report uploaded", // Match frontend category
            userId: user_id,
            title: `DNA Report Uploaded for Kit ${kit_number}`,
            description: `A DNA report has been uploaded for user ID ${user_id}, quote ID ${quote_id}.`,
            route: `/admin/UserData`,
        });

        return res.status(200).json({
            success: true,
            message: "DNA file uploaded and old file replaced successfully",
            file_id: fileId,
        });
    } catch (error) {
        console.error("Error uploading DNA file:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to upload DNA file",
            error: error.message,
        });
    }
});

function encryptBuffer(buf) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
    const enc = Buffer.concat([cipher.update(buf), cipher.final()]);
    const tag = cipher.getAuthTag();
    return { iv, enc, tag };
}

function decryptStream(readPath, iv, tag, res) {
    const decipher = crypto.createDecipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
    decipher.setAuthTag(tag);
    const rs = fs.createReadStream(readPath);
    rs.on("error", () => res.status(500).end());
    rs.pipe(decipher).pipe(res);
}

AdminRouter.post('/create-coupon', adminAuth, async (req, res) => {
  try {
    const { code, discount_percent, max_uses, type, referral_user_id, start_date, end_date } = req.body;

    // Check for duplicate
    const existing = await execute(`SELECT id FROM coupons WHERE code = ?`, [code]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: "Coupon code already exists." });
    }

    await execute(
      `INSERT INTO coupons (code, discount_percent, max_uses, type, referral_user_id, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [code, discount_percent, max_uses, type, referral_user_id || null, start_date, end_date]
    );

    return res.status(201).json({ success: true, message: "Coupon created successfully." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Failed to create coupon." });
  }
});

AdminRouter.get('/coupons', adminAuth, async (req, res) => {
  const coupons = await execute(`SELECT * FROM coupons ORDER BY created_at DESC`);
  res.json({ success: true, data: coupons });
});

AdminRouter.put('/edit-coupon/:id', adminAuth, async (req, res) => {
  const { id } = req.params;
  const { code, discount_percent, max_uses, status, start_date, end_date } = req.body;

  await execute(
    `UPDATE coupons SET code=?, discount_percent=?, max_uses=?, status=?, start_date=?, end_date=? WHERE id=?`,
    [code, discount_percent, max_uses, status, start_date, end_date, id]
  );

  res.json({ success: true, message: "Coupon updated successfully." });
});

AdminRouter.delete('/delete-coupon/:id', adminAuth, async (req, res) => {
  await execute(`DELETE FROM coupons WHERE id = ?`, [req.params.id]);
  res.json({ success: true, message: "Coupon deleted successfully." });
});
AdminRouter.get('/coupons', adminAuth, async (req, res) => {
  const coupons = await execute(`SELECT * FROM coupons ORDER BY created_at DESC`);
  res.json({ success: true, data: coupons });
});



AdminRouter.get("/get-all-orders", adminAuth, async (req, res) => {
  try {
    // 🔹 Query parameters
    const {
      page = 1,
      limit = 10,
      status,
      start_date,
      end_date,
      search,
    } = req.query;

    const offset = (page - 1) * limit;
    const filters = [];
    const params = [];

    // 🔹 Dynamic filtering
    if (status) {
      filters.push("q.status = ?");
      params.push(status);
    }

    if (start_date && end_date) {
      filters.push("DATE(q.created_at) BETWEEN ? AND ?");
      params.push(start_date, end_date);
    }

    if (search) {
      filters.push(`(
        q.id LIKE ? OR 
        u.full_name LIKE ? OR 
        u.email LIKE ?
      )`);
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // 🔹 Build WHERE clause
    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

    // 🔹 Count total results for pagination
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM quotes q
      LEFT JOIN users u ON q.user_id = u.id
      ${whereClause}
    `;
    const [{ total }] = await execute(countQuery, params);

    // 🔹 Fetch paginated results
    const dataQuery = `
      SELECT q.id AS quote_id, q.status AS order_status, q.created_at,
             u.id AS user_id, u.full_name AS user_name, u.email AS user_email,
             s.first_name, s.last_name, s.email AS shipping_email, s.country_code, s.phone_number,
             s.country, s.flat_house, s.address, s.city, s.state, s.postal_code, s.landmark,
             t.amount AS payment_amount, t.currency AS payment_currency, 
             t.provider AS payment_provider, t.status AS payment_status, t.created_at AS payment_date
      FROM quotes q
      LEFT JOIN users u ON q.user_id = u.id
      LEFT JOIN quote_shipping_details s ON q.id = s.quote_id
      LEFT JOIN transactions t ON q.id = t.quote_id
      ${whereClause}
      ORDER BY q.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const orders = await execute(dataQuery, [...params, Number(limit), Number(offset)]);

    if (!orders.length) {
      return res.status(200).json({
        success: true,
        message: "No orders found.",
        data: [],
        pagination: {
          total: 0,
          current_page: Number(page),
          total_pages: 0,
        },
      });
    }

    // 🔹 Fetch items for each order
    const detailedOrders = await Promise.all(
      orders.map(async (order) => {
        const items = await execute(
          `SELECT qi.id AS item_id, qi.package_id, qi.category_id, qi.price, qi.status,
                  hp.name AS package_name, hp.description AS package_description
           FROM quote_items qi
           LEFT JOIN health_packages hp ON qi.package_id = hp.package_id
           WHERE qi.quote_id = ?`,
          [order.quote_id]
        );

        return {
          order_id: order.quote_id,
          user: {
            id: order.user_id,
            name: order.user_name,
            email: order.user_email,
          },
          order_status: order.order_status,
          order_date: order.created_at,
          payment: {
            amount: order.payment_amount,
            currency: order.payment_currency,
            provider: order.payment_provider,
            status: order.payment_status,
            date: order.payment_date,
          },
          shipping: {
            name: `${order.first_name || ""} ${order.last_name || ""}`.trim(),
            email: order.shipping_email,
            phone: `${order.country_code || ""}${order.phone_number || ""}`,
            address: `${order.flat_house || ""}, ${order.address || ""}, ${order.city || ""}, ${order.state || ""} - ${order.postal_code || ""}`,
            country: order.country,
            landmark: order.landmark,
          },
          items,
        };
      })
    );

    // ✅ Response with pagination
    return res.status(200).json({
      success: true,
      data: detailedOrders,
      pagination: {
        total,
        current_page: Number(page),
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("Error fetching all orders:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all orders.",
    });
  }
});

// AdminRouter.put("/update-order-status/:quoteId", adminAuth, async (req, res) => {
//   const { quoteId } = req.params;
//   const { status } = req.body;

//   // ✅ Extended list with DNA-kit specific statuses
//   const validStatuses = [
//     "paid",
//     "processing",
//     "shipped",
//     "delivered",
//     "cancelled",
//     "kit_ordered",
//     "kit_registered",
//     "kit_received",
//     "dna_sequencing",
//     "report_ready",
//   ];

//   if (!validStatuses.includes(status)) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid order status.",
//     });
//   }

//   try {
//     const result = await execute(
//       `UPDATE quotes SET status = ? WHERE id = ?`,
//       [status, quoteId]
//     );

//     if (result.affectedRows === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Order status updated successfully.",
//       updated_status: status,
//     });
//   } catch (err) {
//     console.error("Error updating order status:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to update order status.",
//     });
//   }
// });
AdminRouter.put("/update-order-status/:quoteId", adminAuth, async (req, res) => {
  const { quoteId } = req.params;
  const { status } = req.body;

  // ✅ Extended list with DNA-kit specific statuses
  const validStatuses = [
    "paid",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "kit_ordered",
    "kit_registered",
    "kit_received",
    "dna_sequencing",
    "report_ready",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status.",
    });
  }

  try {
    const [currentQuoteRows] = await execute(
      `SELECT * FROM quotes WHERE id = ?`,
      [quoteId]
    );

    if (currentQuoteRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentQuote = currentQuoteRows;

    if (status === "report_ready") {
      if (!currentQuote.file_id) {
        return res.status(400).json({
          success: false,
          message: "Please upload DNA report file first.",
          requires_file: true,
          quote_id: quoteId,
          user_id: currentQuote.user_id
        });
      }

      const [fileRows] = await execute(
        `SELECT id FROM files WHERE id = ?`,
        [currentQuote.file_id]
      );

      if (fileRows.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Attached file not found. Please upload a new DNA report file.",
          requires_file: true,
          quote_id: quoteId,
          user_id: currentQuote.user_id
        });
      }
    }

    // 3. Update the status
    const result = await execute(
      `UPDATE quotes SET status = ? WHERE id = ?`,
      [status, quoteId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }


    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      updated_status: status,
      has_file: !!currentQuote.file_id
    });
  } catch (err) {
    console.error("Error updating order status:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update order status.",
    });
  }
});
const generateRandomPassword = () => {
  const length = 12;
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let password = "";
  
  // Ensure at least one of each type for stronger password
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*";
  
  // Add one of each type first
  password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
  password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
  password += numbers.charAt(Math.floor(Math.random() * numbers.length));
  password += symbols.charAt(Math.floor(Math.random() * symbols.length));
  
  // Fill the rest randomly
  for (let i = 4; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

AdminRouter.post("/createConsultant", async (req, res) => { 
  try {
    const {
      full_name,
      email,
      phone,
      organization,
      specialization,
    } = req.body;
    const isExistingEmail = await execute(`SELECT id FROM consultants WHERE email = ? `, [email]);
 
    if (isExistingEmail.length > 0) {
      return res.status(400).json({ success: false, message: "Consultant with this email already exists" });
    }
    const isExistingPhone = await execute(`SELECT id FROM consultants WHERE phone = ? `, [phone]);
    if(isExistingPhone.length > 0){
      return res.status(400).json({ success: false, message: "Consultant with this phone already exists" });
    }
    const random_password = await generateRandomPassword();
    const hashedPassword = await bcrypt.hash(random_password, 10);
    await execute(
      `INSERT INTO consultants (full_name, email, phone,category,organization, meeting_preference, profile_picture, bio,password)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)`,
      [full_name, email, phone,  specialization,organization,'Google Meet', null, 'bio',hashedPassword]
    );
    await sendEmail(
        email,
        "Consultant Account Created - BH",
        `Dear ${full_name},\n\nYour consultant account has been created successfully.\n\nEmail: ${email}\nPassword: ${random_password}\n\nPlease log in and change your password immediately.\n\nBest regards,\n BH Admin Team`
    );

    res.status(201).json({ success: true, message: "Consultant created successfully" });
  } catch (error) {
    console.error("Error creating consultant:", error);
    res.status(500).json({ success: false, message: "Error creating consultant" });
  }
});

// Get all consultants
AdminRouter.get("/getConsultants", async (req, res) => {
  try {
    // 🧠 Extract query parameters with defaults
    let {
      search = "",
      category = "",
      status = "",
      sortBy = "created_at",
      order = "DESC",
      page = 1,
      limit = 10,
    } = req.query;

    // 🧩 Validation & Sanitization
    page = Number(page);
    limit = Number(limit);

    if (isNaN(page) || page < 1) page = 1;
    if (isNaN(limit) || limit < 1 || limit > 100) limit = 10;

    const allowedSortFields = [
      "created_at",
      "full_name",
      "category",
      "email",
      "status",
      "organization",
    ];
    if (!allowedSortFields.includes(sortBy)) sortBy = "created_at";
    order = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

    const offset = (page - 1) * limit;

    // 🧾 Base query
    let query = `
      SELECT 
        id AS consultant_id,
        full_name,
        email,
        category,
        status,
        phone,
        organization,
        created_at
      FROM consultants
      WHERE 1=1
    `;
    const params = [];

    // 🔍 Search by name, email, or category
    if (search) {
      const searchTerm = `%${search}%`;
      query += ` AND (full_name LIKE ? OR email LIKE ? OR category LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // 🧭 Filter by category
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    // ✅ Filter by status (e.g., active/inactive)
    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    // 🔽 Sorting
    query += ` ORDER BY ${sortBy} ${order}`;

    // 📄 Pagination
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    // 🧮 Get data and total count
    const consultants = await execute(query, params);

    const countResult = await execute(
      `
        SELECT COUNT(*) AS total
        FROM consultants
        WHERE 1=1
        ${search ? ` AND (full_name LIKE ? OR email LIKE ? OR category LIKE ?)` : ""}
        ${category ? ` AND category = ?` : ""}
        ${status ? ` AND status = ?` : ""}
      `,
      [
        ...(search ? [`%${search}%`, `%${search}%`, `%${search}%`] : []),
        ...(category ? [category] : []),
        ...(status ? [status] : []),
      ]
    );

    const totalCount = countResult[0]?.total || 0;
    const totalPages = Math.ceil(totalCount / limit);

    // 🟢 Success response
    res.status(200).json({
      success: true,
      message: "Consultants fetched successfully.",
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
      },
      count: consultants.length,
      data: consultants,
    });
  } catch (error) {
    console.error("Error fetching consultants:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching consultants." });
  }
});

// Update consultant
AdminRouter.put("/updateConsultant/:id",async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;

    const updates = Object.keys(fields).map(key => `${key} = ?`).join(", ");
    const values = Object.values(fields);

    await execute(`UPDATE consultants SET ${updates} WHERE id = ?`, [...values, id]);

    res.status(200).json({ success: true, message: "Consultant updated successfully" });
  } catch (error) {
    console.error("Error updating consultant:", error);
    res.status(500).json({ success: false, message: "Error updating consultant" });
  }
});

// Delete consultant
AdminRouter.delete("/deleteConsultant/:id",async (req, res) => {
  try {
    const { id } = req.params;
    await execute(`DELETE FROM consultants WHERE id = ?`, [id]);
    res.status(200).json({ success: true, message: "Consultant deleted successfully" });
  } catch (error) {
    console.error("Error deleting consultant:", error);
    res.status(500).json({ success: false, message: "Error deleting consultant" });
  }
});

// ========================== SLOTS ==========================

// Get all slots with consultant info
AdminRouter.get("/getAllSlots", async (req, res) => {
  try {
    let {
      search = "",
      date = "",
      category = "",
      sortBy = "slot_date",
      order = "DESC",
      status = "",
    } = req.query;

    const allowedSortFields = ["slot_date", "start_time", "end_time"];
    if (!allowedSortFields.includes(sortBy)) sortBy = "slot_date";
    order = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

    let query = `
      SELECT 
        s.*, 
        c.full_name AS consultant_name, 
        c.category AS consultant_category
      FROM slots s
      LEFT JOIN consultants c ON s.consultant_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (date) {
      query += ` AND s.slot_date = ?`;
      params.push(date);
    }

    if (category) {
      query += ` AND c.category = ?`;
      params.push(category);
    }

    if (status) {
      query += ` AND s.status = ?`;
      params.push(status);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      query += ` AND (c.full_name LIKE ? OR c.category LIKE ?)`;
      params.push(searchTerm, searchTerm);
    }

    query += ` ORDER BY ${sortBy} ${order}`;

    const slots = await execute(query, params);

    if (!slots.length) {
      return res.status(404).json({
        success: true,
        message: "No slots found for the given criteria.",
      });
    }

    res.status(200).json({ success: true, count: slots.length, data: slots });
  } catch (error) {
    console.error("Error fetching slots:", error);
    res.status(500).json({ success: false, message: "Error fetching slots." });
  }
});
AdminRouter.post("/createSlot", async (req, res) => {
  try {
    const { consultant_id, slot_date, start_time, end_time } = req.body;

    // 🧩 Basic validation
    if (!consultant_id || !slot_date || !start_time || !end_time) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // 🕒 Validate that end time > start time
    if (moment(end_time, "HH:mm").isSameOrBefore(moment(start_time, "HH:mm"))) {
      return res.status(400).json({
        success: false,
        message: "Invalid time range: end time must be after start time",
      });
    }

    // 🔍 Check if same slot already exists for that consultant
    const [existingSlot] = await execute(
      `SELECT id FROM slots 
       WHERE consultant_id = ? AND slot_date = ? 
       AND start_time = ? AND end_time = ?`,
      [consultant_id, slot_date, start_time, end_time]
    );

    if (existingSlot) {
      return res.status(400).json({
        success: false,
        message: "A slot with the same date and time already exists",
      });
    }

    // ✅ Insert new slot
    await execute(
      `INSERT INTO slots (consultant_id, slot_date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, 'available')`,
      [consultant_id, slot_date, start_time, end_time]
    );

    res
      .status(201)
      .json({ success: true, message: "Slot created successfully" });
  } catch (error) {
    console.error("Error creating slot:", error);
    res
      .status(500)
      .json({ success: false, message: "Error creating slot", error: error.message });
  }
});



// ========================== APPOINTMENTS ==========================

// Get all appointments with user & consultant info
AdminRouter.get("/getAllAppointments", async (req, res) => {
  try {
    let {
      search = "",
      status = "",
      category = "",
      sortBy = "appointment_date",
      order = "DESC",
      start_date = "",
      end_date = "",
    } = req.query;

    const allowedSortFields = [
      "appointment_date",
      "appointment_time",
      "status",
      "category",
      "consultant_name",
    ];
    if (!allowedSortFields.includes(sortBy)) sortBy = "appointment_date";
    order = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

    let query = `
      SELECT 
        a.id AS appointment_id,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.category,
        a.meeting_link,
        a.name AS user_name,
        a.email AS user_email,
        c.full_name AS consultant_name,
        c.category AS consultant_category
      FROM appointments a
      LEFT JOIN consultants c ON a.consultant_id = c.id
      WHERE 1=1
    `;

    const params = [];

    // Filters
    if (status) {
      query += ` AND a.status = ?`;
      params.push(status);
    }

    if (category) {
      query += ` AND a.category = ?`;
      params.push(category);
    }

    if (start_date && end_date) {
      query += ` AND a.appointment_date BETWEEN ? AND ?`;
      params.push(start_date, end_date);
    }

    // Search (user name, consultant name, or email)
    if (search) {
      const searchTerm = `%${search}%`;
      query += ` AND (a.name LIKE ? OR a.email LIKE ? OR c.full_name LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY ${sortBy} ${order}`;

    const appointments = await execute(query, params);

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching appointments." });
  }
});

// Get report by appointmentId (your existing logic)
AdminRouter.get("/getReport/:appointmentId", async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const reports = await execute(
      `SELECT 
          cr.id AS report_id, 
          cr.notes, 
          cr.visible, 
          cr.notify,
          f.id AS file_id,
          f.original_name AS file_name,
          f.mime_type,
          f.size_bytes,
          f.created_at AS uploaded_at
      FROM consultation_reports cr
      LEFT JOIN files f ON cr.file_id = f.id
      WHERE cr.appointment_id = ?`,
      [appointmentId]
    );

    res.status(200).json({ success: true, data: reports });
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({ success: false, message: "Error fetching report" });
  }
});



module.exports = { AdminRouter }

