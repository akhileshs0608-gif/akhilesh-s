const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { userAuth } = require("../middleware/middleware");
const execute = require("../db");
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const crypto = require('crypto');
const axios = require('axios');
const moment = require('moment');
const { v4: uuidv4 } = require("uuid");
const { sendEmail } = require("../services/emailService");
const { sendMessage, getConversations, getMessageByApointmentId } = require("./messageController");
const fsp = fs.promises;



const SECURE_DIR = path.join(__dirname, "..", "secure_storage");
if (!fs.existsSync(SECURE_DIR)) fs.mkdirSync(SECURE_DIR);
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY);




const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + "-" + unique + ext);
    },
});

const storage2 = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, "uploads/contact");

        // Create the folder if it doesn't exist
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, "contact-" + file.fieldname + "-" + unique + ext);
    },
});

const upload = multer({ storage });
const upload2 = multer({ storage: storage2 });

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




router.post("/contact", async (req, res) => {
    const { name, mobile, email, message } = req.body;
    if (!name || !mobile || !email || !message) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const query = `
    INSERT INTO contacts (name, mobile, email, message)
    VALUES (?, ?, ?, ?)
  `;

    try {
        await execute(query, [name, mobile, email, message]);
        return res.status(200).json({ message: "Data inserted successfully" });
    } catch (error) {
        console.error("Database Error:", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});


router.post("/email", async (req, res) => {
    const { mail } = req.body;
    if (!mail) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const query = `INSERT INTO email (email) VALUES (?)`;

    try {
        await execute(query, [mail]);
        res.status(200).json({ message: "Data inserted successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

router.post("/consultation", async (req, res) => {
    const { Name, Email, Country, Phonenumber, Health, Mode, Message } = req.body;

    if (!Name || !Email || !Country || !Phonenumber || !Health || !Mode || !Message) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const query = `
    INSERT INTO consultation (Name, Email, Country, Phonenumber, Health, Mode, Message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

    try {
        await execute(query, [Name, Email, Country, Phonenumber, Health, Mode, Message]);
        res.status(200).json({ message: "Data inserted successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


// ✅ Fetch consultants with optional filters
router.get("/getConsultants",userAuth,  async (req, res) => {
  try {
    const { category, language, specialty, location, status,search } = req.query;

    // Base query
    let query = `SELECT id, full_name, degrees, languages, location, email, phone,
                        category, specialization, experience, area_of_focus,
                        meeting_preference, profile_picture, bio, status
                 FROM consultants
                 WHERE 1=1`;

    const params = [];

    // Apply filters if provided
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

   if (language) {
  query += ` AND FIND_IN_SET(LOWER(?), LOWER(languages))`;
  params.push(language.toLowerCase());
}


    if (specialty) {
      query += ` AND specialization LIKE ?`;
      params.push(`%${specialty}%`);
    }

    if (location) {
      query += ` AND location LIKE ?`;
      params.push(`%${location}%`);
    }

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    } else {
      query += ` AND status = 'active'`; // default only active consultants
    }
    if (search) {
  query += ` AND (LOWER(full_name) LIKE ? OR LOWER(specialization) LIKE ?)`;
  const search = `%${req.query.search.toLowerCase()}%`;
  params.push(search, search);
}


    query += ` ORDER BY created_at DESC`;

    const consultants = await execute(query, params);

    return res.status(200).json({
      success: true,
      total: consultants.length,
      data: consultants,
    });
  } catch (error) {
    console.error("Error fetching consultants:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});
router.get('/getConsultantById/:id',userAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const rows = await execute(
      'SELECT * FROM consultants WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Consultant not found' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching consultant:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get("/contact", async (req, res) => {
    const query = `SELECT * FROM contacts ORDER BY id DESC`;
    try {
        const results = await execute(query);
        res.status(200).json(results);
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


router.get("/consultation", async (req, res) => {
    const query = `SELECT * FROM consultation ORDER BY id DESC`;
    try {
        const results = await execute(query);
        res.status(200).json(results);
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


router.post("/blogs",
    upload.fields([
        { name: "featuredImage", maxCount: 1 },
        { name: "additionalMedia", maxCount: 1 },
    ]),
    async (req, res) => {
        const {
            blogTitle,
            metaTitle,
            metaDescription,
            slug,
            metaTags,
            breadcrumb,
            shortSummary,
            contentBody,
        } = req.body;

        if (
            !blogTitle ||
            !metaTitle ||
            !metaDescription ||
            !slug ||
            !metaTags ||
            !breadcrumb ||
            !shortSummary ||
            !contentBody
        ) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        const featuredImage = req.files["featuredImage"]?.[0]?.filename || "";
        const additionalMedia = req.files["additionalMedia"]?.[0]?.filename || "";

        const query = `
        INSERT INTO blogs 
        (blogTitle, metaTitle, metaDescription, slug, metaTags, breadcrumb, featuredImage, additionalMedia, shortSummary, contentBody)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

        try {
            await execute(query, [
                blogTitle,
                metaTitle,
                metaDescription,
                slug,
                metaTags,
                breadcrumb,
                featuredImage,
                additionalMedia,
                shortSummary,
                contentBody,
            ]);

            res.status(200).json({ message: "Blog saved successfully" });
        } catch (err) {
            console.error("Insert error:", err);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
);


router.get('/blogs', async (req, res) => {
    const query = 'SELECT * FROM blogs ORDER BY createdAt DESC';
    try {
        const results = await execute(query);
        res.status(200).json(results);
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});



router.get('/blogs/:slug', async (req, res) => {
    const id = req.params.slug;
    const query = 'SELECT * FROM blogs WHERE id = ?';
    try {
        const results = await execute(query, [id]);
        if (results.length === 0) {
            return res.status(404).json({ message: "Blog not found" });
        }
        res.status(200).json(results[0]);
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


router.post(
    "/blogs/update",
    upload.fields([
        { name: "featuredImage", maxCount: 1 },
        { name: "additionalMedia", maxCount: 1 },
    ]),
    async (req, res) => {
        const {
            id,
            blogTitle,
            metaTitle,
            metaDescription,
            slug,
            metaTags,
            breadcrumb,
            shortSummary,
            contentBody,
        } = req.body;

        if (
            !id || !blogTitle || !metaTitle || !metaDescription || !slug ||
            !metaTags || !breadcrumb || !shortSummary || !contentBody
        ) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        const featuredImage = req.files["featuredImage"]?.[0]?.filename || null;
        const additionalMedia = req.files["additionalMedia"]?.[0]?.filename || null;

        const updateFields = [
            "blogTitle = ?", "metaTitle = ?", "metaDescription = ?", "slug = ?",
            "metaTags = ?", "breadcrumb = ?", "shortSummary = ?", "contentBody = ?"
        ];
        const values = [
            blogTitle, metaTitle, metaDescription, slug,
            metaTags, breadcrumb, shortSummary, contentBody
        ];

        if (featuredImage) {
            updateFields.push("featuredImage = ?");
            values.push(featuredImage);
        }

        if (additionalMedia) {
            updateFields.push("additionalMedia = ?");
            values.push(additionalMedia);
        }

        values.push(id);

        const query = `UPDATE blogs SET ${updateFields.join(", ")} WHERE id = ?`;

        try {
            await execute(query, values);
            res.status(200).json({ message: "Blog updated successfully" });
        } catch (err) {
            console.error("Update error:", err);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
);


router.delete('/blogs/:id', async (req, res) => {
    const blogId = req.params.id;
    const query = `DELETE FROM blogs WHERE id = ?`;
    try {
        await execute(query, [blogId]);
        res.status(200).json({ message: 'Blog deleted successfully' });
    } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ message: 'Failed to delete blog' });
    }
});


router.post("/contact_file",
    upload2.fields([
        { name: "file", maxCount: 1 },
    ]), async (req, res) => {
        const { name, email, phone, message } = req.body;
        //console.log(req.files)
        const file = req.files && req.files.file && req.files.file[0] ? req.files.file[0].filename : null;
        console.log(file)
        if (!name || !email || !phone || !message) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        const query = `
    INSERT INTO contact_file (name, email, phone, message, file)
    VALUES (?, ?, ?, ?, ?)`;

        try {
            await execute(query, [name, email, phone, message, file]);
            res.status(200).json({ message: "Data inserted successfully" });
        } catch (error) {
            console.error("Database Error:", error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
);

const generateReferralCode = () => `BH${Math.floor(100000 + Math.random() * 900000)}`;

router.post("/register", async (req, res) => {
  const {
    fullName,
    email,
    phone,
    country,
    state,
    birthDate,
    password,
    referralCode,
    whatsappNumber,
    coupon
  } = req.body;

  try {
    //   1. Check for missing fields
    const missingFields = [];
    if (!fullName) missingFields.push("fullName");
    if (!email) missingFields.push("email");
    if (!phone) missingFields.push("phone");
    if (!country) missingFields.push("country");
    if (!state) missingFields.push("state");
    if (!birthDate) missingFields.push("birthDate");
    if (!password) missingFields.push("password");

    if (missingFields.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: `Missing fields: ${missingFields.join(", ")}` });
    }

    //   2. Check if email or phone already exists
    const [existingUser] = await execute(
      "SELECT id, email FROM users WHERE email = ? OR phone = ? LIMIT 1",
      [email, phone]
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.email === email
            ? "Email is already registered. Please use another email."
            : "Phone number is already registered."
      });
    }

    //   3. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    //   4. Generate next kit number
    // const [lastKit] = await execute("SELECT kit_number FROM users ORDER BY id DESC LIMIT 1");
    // let newKitNumber;
    // if (lastKit && lastKit.kit_number) {
    //   const lastNumber = parseInt(lastKit.kit_number.replace("BH", ""), 10);
    //   newKitNumber = "BH" + String(lastNumber + 1).padStart(5, "0");
    // } else {
    //   newKitNumber = "BH00001";
    // }

    //   5. Generate a unique referral code
    let uniqueReferralCode;
    let isUnique = false;
    while (!isUnique) {
      uniqueReferralCode = generateReferralCode();
      const existing = await execute("SELECT id FROM users WHERE referral_code = ?", [
        uniqueReferralCode
      ]);
      if (existing.length === 0) isUnique = true;
    }

    //   6. Get referred_by if referral code provided
    let referredBy = null;
    if (referralCode) {
      const refUser = await execute("SELECT id FROM users WHERE referral_code = ?", [referralCode]);
      if (refUser.length > 0) {
        referredBy = refUser[0].id;
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid referral code. Please check and try again."
        });
      }
    }

    //   7. Insert new user
    const insertQuery = `
      INSERT INTO users (
        full_name, email, phone, country, state, birth_date, password,
        referral_code, referred_by, kit_number, whatsappNumber,coupon
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)
    `;

    const result = await execute(insertQuery, [
      fullName,
      email,
      phone,
      country,
      state,
      birthDate,
      hashedPassword,
      uniqueReferralCode,
      referredBy,
      '',
      whatsappNumber,
      coupon
    ]);


    //   8. Respond success
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        referralCode: uniqueReferralCode,
        referredBy
      }
    });
  } catch (error) {
    console.error("   Error during registration:", error);
    return res.status(500).json({
      success: false,
      message: "Error during registration",
      error: error.message
    });
  }
});





router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password.' });
        }

        const userResult = await execute('SELECT * FROM users WHERE email = ?', [email]);

        if (userResult.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const user = userResult[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const tokenPayload = {
            user_id: user.id,
            email: user.email,
            username: user.full_name,
            kit_number: user.kit_number
        };

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '12h' });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                phone: user.phone,
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Server error during login', error });
    }
});


router.get('/categories/:id', async (req, res) => {
    try {
        const categoryId = parseInt(req.params.id);
        if (isNaN(categoryId)) {
            return res.status(400).json({ error: 'Invalid category ID' });
        }

        const rows = await execute('SELECT * FROM health_package_categories WHERE category_id = ?', [categoryId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error('GET /categories/:id error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/packages', async (req, res) => {
    try {
        const categoryId = parseInt(req.query.category_id);
        if (!categoryId || isNaN(categoryId)) {
            return res.status(400).json({ error: 'Valid category_id is required' });
        }

        const rows = await execute('SELECT * FROM health_packages WHERE category_id = ?', [categoryId]);
        const packages = rows.map(pkg => ({
            ...pkg,
            features: JSON.parse(pkg.features)
        }));
    // // ✅ Correct function call syntax
    // const email=await sendEmail({
    //   to: "shubhamsandilyadbg2@gmail.com",
    //   subject: "Test Subject",
    //   text: "This is a test email from Beyond Horizon"
    // });
        res.status(200).json(packages);
    } catch (error) {
        console.error('GET /packages error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/cart', userAuth, async (req, res) => {
  try {
    const user_id = req.user.id;

    // 🔹 Step 1: Remove duplicate category entries, keeping only the latest one
    await execute(`
      DELETE c1 FROM cart c1
      JOIN cart c2
        ON c1.category_id = c2.category_id
        AND c1.user_id = c2.user_id
        AND c1.id < c2.id
      WHERE c1.user_id = ?
    `, [user_id]);

    // 🔹 Step 2: Fetch remaining unique category IDs
    const rows = await execute(
      'SELECT DISTINCT category_id FROM cart WHERE user_id = ?',
      [user_id]
    );

    res.status(200).json(rows.map(row => row.category_id));

  } catch (error) {
    console.error('GET /cart error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});




router.post('/cart/add', userAuth, async (req, res) => {
  const { category_id, amount } = req.body;
  const user_id = req.user.id;

  try {
    // 🔹 Validate input
    if (!category_id || isNaN(category_id)) {
      return res.status(400).json({ error: 'Valid category_id is required' });
    }

    // 🔹 Get current category details
    const [currentCategory] = await execute(
      'SELECT category_id, selling_price FROM health_package_categories WHERE category_id = ?',
      [category_id]
    );

    if (!currentCategory) {
      return res.status(404).json({ error: 'Invalid category' });
    }

    const currentPrice = currentCategory.selling_price;

    // 🔹 Check all categories in cart for this user
    const existingCategories = await execute(
      `SELECT DISTINCT category_id 
       FROM cart 
       WHERE user_id = ?`,
      [user_id]
    );

    if (existingCategories.length) {
      // Get price details of all existing categories
      const ids = existingCategories.map(c => c.category_id);
      const placeholders = ids.map(() => '?').join(',');
      const existingCategoryDetails = await execute(
        `SELECT category_id, selling_price FROM health_package_categories WHERE category_id IN (${placeholders})`,
        ids
      );

      // If user adds a higher-priced category, remove all lower ones
      for (const existing of existingCategoryDetails) {
        if (existing.selling_price < currentPrice) {
          await execute(
            'DELETE FROM cart WHERE user_id = ? AND category_id = ?',
            [user_id, existing.category_id] // ✅ FIXED: use correct field name
          );
        } else if (existing.selling_price > currentPrice) {
          // If user tries to add a lower-priced category while higher one exists
          return res.status(400).json({
            error: 'A higher plan is already in your cart.',
          });
        }
      }
    }

    // 🔹 Check if category already exists in cart
    const [categoryInCart] = await execute(
      'SELECT * FROM cart WHERE user_id = ? AND category_id = ?',
      [user_id, category_id]
    );

    if (categoryInCart) {
      return res.status(400).json({ error: 'This category is already in your cart.' });
    }

    // 🔹 Fetch all packages under the given category
    const allPackages = await execute(
      'SELECT * FROM health_packages WHERE category_id = ?',
      [category_id]
    );

    if (!allPackages.length) {
      return res.status(404).json({ error: 'No packages found under this category' });
    }

    // 🔹 Add all packages under category to cart
    for (const pkg of allPackages) {
      await execute(
        'INSERT INTO cart (user_id, category_id, package_id, amount) VALUES (?, ?, ?, ?)',
        [user_id, pkg.category_id, pkg.package_id, pkg.price || amount || 0]
      );
    }

    res.status(201).json({
      success: true,
      message: 'All packages under this category added to cart successfully.',
    });

  } catch (error) {
    console.error('POST /cart/add error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});




router.get('/cart/count', userAuth, async (req, res) => {
  const user_id = req.user.id;

  try {
    const [result] = await execute(
      'SELECT COUNT(*) AS itemCount FROM cart WHERE user_id = ?',
      [user_id]
    );

    res.status(200).json({
      success: true,
      count: result.itemCount || 0,
    });
  } catch (error) {
    console.error('GET /cart/count error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});




router.post('/cart/remove', userAuth, async (req, res) => {
  const { category_id, package_id } = req.body;
  const user_id = req.user.id;

  try {
    // 🔹 Validate input
    if (!category_id || isNaN(category_id)) {
      return res.status(400).json({ error: 'Valid category_id is required' });
    }

    // ✅ Case 1: Remove specific package
    if (package_id && !isNaN(package_id)) {
      const [itemExists] = await execute(
        'SELECT * FROM cart WHERE user_id = ? AND category_id = ? AND package_id = ?',
        [user_id, category_id, package_id]
      );

      if (!itemExists) {
        return res.status(404).json({ error: 'Item not found in cart' });
      }

      await execute(
        'DELETE FROM cart WHERE user_id = ? AND category_id = ? AND package_id = ?',
        [user_id, category_id, package_id]
      );

      // 🔹 Also remove from quote_items if exists
      await execute(
        `DELETE qi FROM quote_items qi
         JOIN quotes q ON qi.quote_id = q.id
         WHERE q.user_id = ? AND qi.category_id = ? AND qi.package_id = ?
         AND q.status NOT IN ('paid', 'cancelled', 'rejected')`,
        [user_id, category_id, package_id]
      );

      return res.status(200).json({ message: 'Package removed from cart successfully' });
    }

    // ✅ Case 2: Remove all packages of a category
    const categoryItems = await execute(
      'SELECT * FROM cart WHERE user_id = ? AND category_id = ?',
      [user_id, category_id]
    );

    if (!categoryItems.length) {
      return res.status(404).json({ error: 'No items found in this category in cart' });
    }

    await execute('DELETE FROM cart WHERE user_id = ? AND category_id = ?', [
      user_id,
      category_id,
    ]);


    res.status(200).json({
      message: 'All packages from this category removed from cart successfully',
    });
  } catch (error) {
    console.error('POST /cart/remove error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});



router.get('/cart/details', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const sql = `
            SELECT 
                c.package_id,
                p.name AS package_name,
                p.features,
                cat.category_id,
                cat.category_name,
                cat.description AS category_description,
                cat.selling_price AS category_sp,
                cat.original_price AS category_op,
                cat.discount AS category_discount
            FROM cart c
            INNER JOIN health_packages p ON c.package_id = p.package_id
            INNER JOIN health_package_categories cat ON p.category_id = cat.category_id
            WHERE c.user_id = ?
        `;

        const results = await execute(sql, [userId]);

        if (!results.length) {
            return res.status(200).json({ message: 'Cart is empty', data: [] });
        }

        // --- Separate packages and categories cleanly ---
        const packages = results.map(item => ({
            package_id: item.package_id,
            package_name: item.package_name,
            category_id: item.category_id,
            features: (() => {
                try {
                    return JSON.parse(item.features || '[]');
                } catch {
                    return [];
                }
            })()
        }));

        // Unique categories only (no duplicates)
        const categoriesMap = new Map();
        results.forEach(item => {
            if (!categoriesMap.has(item.category_id)) {
                categoriesMap.set(item.category_id, {
                    category_id: item.category_id,
                    category_name: item.category_name,
                    category_description: item.category_description,
                    sp: item.category_sp,
                    op: item.category_op,
                    discount: item.category_discount
                });
            }
        });

        const categories = Array.from(categoriesMap.values());
 const quotes = await execute(
            `SELECT * FROM quotes 
             WHERE user_id = ? AND status NOT IN ('paid', 'cancelled', 'rejected') 
             ORDER BY created_at DESC 
             LIMIT 1`,
            [userId]
        );
        const quote = quotes[0];

        if (!quote) {
            return res.status(404).json({ success: false, message: 'No active quote found.' });
        }

        const coupon= await execute(
            `SELECT coupon FROM users 
             WHERE id = ?`,[userId]);
            
        // --- Final clean response ---
        return res.status(200).json({
            quote,
            coupon:coupon[0].coupon,
            message: 'Cart data fetched successfully',
            data: {
                packages,
                categories
            }
        });
    } catch (err) {
        console.error('Cart Fetch Error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});





// router.post('/quote-request', userAuth, async (req, res) => {
//     const userId = req.user.id;
//     const { packages } = req.body;

//     if (!Array.isArray(packages) || packages.length === 0) {
//         return res.status(400).json({ success: false, message: 'Invalid or empty package list.' });
//     }

//     try {
//         const quoteResult = await execute(`INSERT INTO quotes (user_id, status) VALUES (?, 'quoted')`, [userId]);

//         const quoteId = quoteResult.insertId;

//         const itemInsertPromises = packages.map(pkg => {
//             return execute(
//                 `INSERT INTO quote_items (quote_id, package_id, category_id, status) VALUES (?, ?, ?, 'quoted')`,
//                 [quoteId, pkg.package_id, pkg.category_id]
//             );
//         });

//         await Promise.all(itemInsertPromises);

//         await sendNotification({
//             role: 'admin',
//             category: "Quote",
//             title: 'New Quote Request',
//             description: `User #${userId} has requested a new quote (ID: ${quoteId}).`,
//             userId: userId,
//             route: `/admin/paymentrequest`
//         });

//         await sendNotification({
//             role: 'user',
//             category: "Quote",
//             title: 'New Quote Request',
//             description: `You have requested a new quote (ID: ${quoteId}).`,
//             userId: userId,
//             route: "/user/cart-page",
//         });

//         return res.status(201).json({ success: true, message: 'Quote requested successfully.', quoteId });
//     } catch (err) {
//         console.error('Error creating quote request:', err);
//         return res.status(500).json({ success: false, message: 'Failed to create quote request.' });
//     }
// });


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

router.get('/user-notifications', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const rows = await execute(
            `SELECT * FROM notifications WHERE user_id = ? AND role = 'user' ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({ success: true, data: rows });
    } catch (err) {
        console.error('Error fetching user notifications:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
    }
});


router.get('/active-quote', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const rows = await execute(`
        SELECT id, status FROM quotes 
        WHERE user_id = ? AND status NOT IN ('paid', 'cancelled', 'rejected') 
        ORDER BY created_at DESC 
        LIMIT 1`, [userId]);

        const hasActiveQuote = rows.length > 0;

        return res.status(200).json({ success: true, available: hasActiveQuote, status: rows[0]?.status });

    } catch (err) {
        console.error('Error checking active quote:', err);
        return res.status(500).json({ success: false, available: false, message: 'Server error' });
    }
});


router.post('/cart-clear', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const result = await execute('DELETE FROM cart WHERE user_id = ?', [userId]);

        if (result.affectedRows > 0) {
            return res.status(200).json({ success: true, message: 'Cart cleared.' });
        } else {
            return res.status(200).json({ success: true, message: 'Cart already empty.' });
        }

    } catch (error) {
        console.error("Error clearing cart:", error);
        return res.status(500).json({ success: false, message: 'Failed to clear cart.' });
    }
});


router.get('/get-quote', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const quotes = await execute(
            `SELECT * FROM quotes 
             WHERE user_id = ? AND status NOT IN ('paid', 'cancelled', 'rejected') 
             ORDER BY created_at DESC 
             LIMIT 1`,
            [userId]
        );
        const quote = quotes[0];

        if (!quote) {
            return res.status(404).json({ success: false, message: 'No active quote found.' });
        }

        const items = await execute(`
            SELECT qi.*, p.name AS package_name, c.category_name AS category_name
            FROM quote_items qi
            JOIN health_packages p ON p.package_id = qi.package_id
            JOIN health_package_categories c ON c.category_id = qi.category_id
            WHERE qi.quote_id = ?
        `, [quote.id]);

        return res.status(200).json({
            success: true,
            quote,
            items
        });
    } catch (err) {
        console.error('Error fetching active quote:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch active quote.'
        });
    }
});


router.post('/quote-shipping-details', userAuth, async (req, res) => {
  const {
    firstName, lastName, email, countryCode, phoneNumber,
    country, flatHouse, address, city, state, postalCode, landmark
  } = req.body;

  const user_id = req.user.id;

  try {
    // 🔹 Validate required fields
    if (!firstName || !lastName || !email || !phoneNumber ||
        !country || !flatHouse || !address || !city || !state || !postalCode) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // 🔹 Validation rules
    const validations = {
      firstName: /^[a-zA-Z\s-]{2,50}$/.test(firstName) ? '' : 'Invalid first name',
      lastName: /^[a-zA-Z\s-]{2,50}$/.test(lastName) ? '' : 'Invalid last name',
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Invalid email',
      phoneNumber: /^\d{8,15}$/.test(phoneNumber) ? '' : 'Invalid phone number',
      country: country ? '' : 'Country is required',
      flatHouse: /^[a-zA-Z0-9\s,\/-]{1,100}$/.test(flatHouse) ? '' : 'Invalid flat/house number',
      address: /^[a-zA-Z0-9\s,.-]{5,200}$/.test(address) ? '' : 'Invalid address',
      city: /^[a-zA-Z\s-]{2,100}$/.test(city) ? '' : 'Invalid city',
      state: state ? '' : 'State is required',
      postalCode: /^[a-zA-Z0-9\s-]{3,10}$/.test(postalCode) ? '' : 'Invalid postal code'
    };

    const errors = Object.values(validations).filter(error => error);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] });
    }

    // 🔹 Fetch all items from user's cart
    const cartItems = await execute(
      `SELECT * FROM cart WHERE user_id = ?`,
      [user_id]
    );

    if (!cartItems.length) {
      return res.status(400).json({ success: false, message: 'No items in cart to generate quote.' });
    }

    // 🔹 Always create a new quote
    const result = await execute(
      `INSERT INTO quotes (user_id, status) VALUES (?, 'pending')`,
      [user_id]
    );
    const quoteId = result.insertId;

    // 🔹 Insert quote items (for each package in the cart)
    for (const item of cartItems) {
      await execute(
        `INSERT INTO quote_items (quote_id, package_id, category_id, status)
         VALUES (?, ?, ?, 'quoted')`,
        [quoteId, item.package_id, item.category_id]
      );
    }

    // 🔹 Insert shipping details for this quote
    await execute(
      `INSERT INTO quote_shipping_details
       (quote_id, first_name, last_name, email, country_code, phone_number, country, flat_house, address, city, state, postal_code, landmark)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [quoteId, firstName, lastName, email, countryCode, phoneNumber, country, flatHouse, address, city, state, postalCode, landmark]
    );

    // ✅ Final response
    res.status(200).json({
      success: true,
      message: 'New quote generated successfully with shipping details.',
      quoteId: { id: quoteId },
    });

  } catch (err) {
    console.error('POST /quote-shipping-details error:', err);
    res.status(500).json({ success: false, message: 'Failed to save shipping details and generate quote.' });
  }
});




router.post('/payment/create-checkout-session', userAuth, async (req, res) => {
    try {
        const { amount, currency, quoteId } = req.body;

        if (!amount || !currency || !quoteId) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        if (amount < 100) {
            return res.status(400).json({ success: false, message: 'Amount must be at least $1.00' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: currency,
                        product_data: { name: `Quote #${quoteId}` },
                        unit_amount: amount,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.CLIENT_URL}/OrderCheckout?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/OrderCheckout?session_id={CHECKOUT_SESSION_ID}`,
            metadata: { quoteId: quoteId.toString() }
        });

        res.json({ success: true, sessionId: session.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
});


router.post('/payment/verify-session', userAuth, async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent'],
    });

    if (!session?.payment_intent) {
      return res.status(404).json({
        success: false,
        message: 'Payment Intent not found for this session'
      });
    }

    const paymentIntent = session.payment_intent;

    console.log(`✅ Verified payment ${paymentIntent.id} - ${paymentIntent.amount / 100} ${paymentIntent.currency}`);

    res.json({
      success: true,
      paymentIntent
    });

  } catch (error) {
    console.error('❌ Stripe Verify Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment session',
      error: error.message
    });
  }
});
router.post('/mark-consent-completed', userAuth, async (req, res) => {
  try {
    const user = await execute('select * from users where id = ?',[req.user.id]);
    user.consent_completed = true;
    await user.save();
    res.json({ success: true, message: 'Consent process marked as completed' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post("/payment/save-transaction", userAuth, async (req, res) => {
    const { quoteId, paymentIntentId, amount, currency, status, provider } = req.body;
    const userId = req.user.id;

    if (!quoteId || !paymentIntentId || !amount || !currency || !status || !provider) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    try {

        const result = await execute(
            `INSERT INTO transactions 
            (quote_id, payment_intent_id, amount, currency, status, provider, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [quoteId, paymentIntentId, parseFloat(amount).toFixed(2), currency?.toUpperCase(), status, provider]
        );

        const statusLower = status.toLowerCase();

        if (statusLower === "succeeded" || statusLower === "success" || statusLower === "completed") {

            await execute(`UPDATE quotes SET status = 'kit_ordered' WHERE id = ?`, [quoteId]);

            await execute(`DELETE FROM cart WHERE user_id = ?`, [userId]);

            await sendNotification({
                role: "user",
                category: "Payments", // Match frontend category
                title: `${provider} Payment Successful`,
                description: `Payment of ${amount} ${currency} for Quote ID: ${quoteId} was successful.`,
                userId: userId,
                route: `/user/PaymentHistory`
            });

            // ✅ Send alert notification
            await sendNotification({
                role: "user",
                category: "Alerts", // Match frontend category
                title: "Payment Completed",
                description: `Your payment has been processed successfully. Your order is now being prepared.`,
                userId: userId,
                route: `/user/MyOrders`
            });


        } else {

            await execute(`UPDATE quotes SET status = 'pending' WHERE id = ?`, [quoteId]);

            await execute(`DELETE FROM cart WHERE user_id = ?`, [userId]);

            await sendNotification({
                role: "user",
                category: "Payments", // Match frontend category
                title: `${provider} Payment Failed`,
                description: `Payment for Quote ID: ${quoteId} was unsuccessful. Please try again.`,
                userId: userId,
                route: `/user/PaymentHistory`
            });

            // ✅ Send alert notification
            await sendNotification({
                role: "user",
                category: "Alerts", // Match frontend category
                title: "Payment Failed",
                description: `Your payment could not be processed. Please check your payment details and try again.`,
                userId: userId,
                route: `/user/cart-page`
            });
        }

        res.json({ success: true, message: "Transaction saved", id: result.insertId });

    } catch (error) {
        console.error("Error saving transaction:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});


router.get('/get-shipping-details', userAuth, async (req, res) => {
    const { quoteId } = req.query;

    if (!quoteId) {
        return res.status(400).json({ success: false, message: 'quoteId is required' });
    }
    try {
        const result = await execute(`SELECT * FROM quote_shipping_details WHERE quote_id = ?`, [quoteId]);
        res.status(200).json({
            success: true, message: 'Shipping details fetched successfully.', data: result[0]
        });
    } catch (err) {
        console.error('Error fetching shipping details:', err);
        res.status(500).json({
            success: false, message: 'Failed to fetch shipping details.'
        });
    }
});


router.get("/payment-history", userAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
      SELECT 
        t.id AS transaction_id,
        t.payment_intent_id,
        t.amount,
        t.currency,
        t.status,
        t.provider,
        t.created_at,
        q.id AS quote_id,
        q.status AS quote_status,
        q.created_at AS quote_date,
        h.name AS package_name,
        h.sale_price AS package_price
      FROM transactions t
      INNER JOIN quotes q ON t.quote_id = q.id
      INNER JOIN quote_items qi ON qi.quote_id = q.id
      INNER JOIN health_packages h ON qi.package_id = h.package_id
      WHERE q.user_id = ?
      ORDER BY t.created_at DESC
    `;
        const paymentHistory = await execute(query, [userId]);
        res.status(200).json({
            success: true,
            payments: paymentHistory
        });
    } catch (error) {
        console.error("Error fetching payment history:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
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

router.post("/upload-consent-files", userAuth, fileuploads.fields([{ name: "consentFiles" }, { name: "bloodReports" }, { name: "medicalReports" }]), async (req, res) => {
    try {
        const { id: userId, email } = req.user;

        const catMap = [
            ["consentFiles", "consent"],
            ["bloodReports", "blood"],
            ["medicalReports", "medical"]
        ];

        for (const [field, category] of catMap) {
            const files = (req.files?.[field] || []);
            for (const f of files) {
                const { iv, enc, tag } = encryptBuffer(f.buffer);
                const storedName = uuidv4();
                const filePath = path.join(SECURE_DIR, storedName);
                await fsp.writeFile(filePath, enc);

                await execute(
                    `INSERT INTO files (user_id, category, original_name, stored_name, mime_type, size_bytes, iv, auth_tag)
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [userId , category, f.originalname, storedName, f.mimetype, f.size, iv, tag]
                );
            }
        }
              await sendNotification({
            role: "user",
            category: "consent form sign", // Match frontend category
            title: `Consent File Upload Successful`,
            description: `User #${userId} successfully uploaded consent files.`,
            userId: userId,
            route: `/user/ConsentForm`
        });

        // ✅ Also send alert notification
        await sendNotification({
            role: "user",
            category: "Alerts", // Match frontend category
            title: "Files Uploaded Successfully",
            description: `Your files have been uploaded and stored securely.`,
            userId: userId,
            route: `/user/uploaded-files`
        });
        res.json({ message: "Files uploaded securely" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: e.message || "Upload failed" });
    }
}
);

router.get("/get-uploaded-files", userAuth, async (req, res) => {
  try {
    const { id: userId } = req.user;

    // ✅ Fetch user-uploaded files
    const userFiles = await execute(
      `SELECT 
        id, 
        category, 
        original_name AS file_name, 
        mime_type, 
        size_bytes, 
        created_at, 
        NULL AS consultant_name,
        'user_upload' AS source
      FROM files 
      WHERE user_id = ? 
      ORDER BY created_at DESC`,
      [userId]
    );

    const consultantReports = await execute(
      `SELECT 
        r.id, 
        'consultation_report' AS category, 
        r.report_title AS file_name,
        'application/pdf' AS mime_type,
        NULL AS size_bytes,
        r.uploaded_at AS created_at,
        c.full_name AS consultant_name,
        r.type AS report_type,
        'consultant_report' AS source,
        r.file_path
      FROM consultation_reports r
      JOIN consultants c ON r.consultant_id = c.id
      WHERE r.user_id = ?
      ORDER BY r.uploaded_at DESC`,
      [userId]
    );

    const allFiles = [...userFiles, ...consultantReports].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    console.log("Fetched files:", allFiles);
    if (allFiles.length === 0) {
      return res.status(404).json({ success: false, message: "No files found" });
    }

    res.status(200).json({ success: true, data: allFiles });
  } catch (error) {
    console.error("Error fetching files:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error. Please try again later.",
      error: error.message,
    });
  }
});


router.delete("/delete-uploaded-file/:id", userAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { id: userId } = req.user;

        const file = await execute("SELECT * FROM files WHERE id = ? AND user_id = ?", [id, userId]);
        if (!file || file.length === 0) {
            return res.status(404).json({ success: false, message: "File not found or unauthorized" });
        }

        const storedName = file[0].stored_name;
        const filePath = path.join(SECURE_DIR, storedName);

        if (fs.existsSync(filePath)) {
            await fsp.unlink(filePath);
        }

        await execute("DELETE FROM files WHERE id = ?", [id]);

        res.json({ success: true, message: "File deleted successfully" });
    } catch (error) {
        console.error("Error deleting file:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

router.get("/files/:id/download", userAuth, async (req, res) => {
    const { id: userId, kit_number } = req.user;
    const fileId = req.params.id;

    try {
        const rows = await execute("SELECT * FROM files WHERE id = ? LIMIT 1", [fileId]);
        if (!rows.length) return res.status(404).json({ message: "Not found" });

        const file = rows[0];
        console.log('File record:', file);
        
        if (String(file.user_id) !== String(userId)) {
            return res.status(403).json({ message: "Access denied" });
        }

        const fullPath = path.join(SECURE_DIR, file.stored_name);
        if (!fs.existsSync(fullPath)) {
            return res.status(404).json({ message: "File not found on disk" });
        }

        const encryptedData = await fs.promises.readFile(fullPath);
        
        const iv = Buffer.from(file.iv, 'hex'); 
        const authTag = Buffer.from(file.auth_tag, 'hex'); 
        
        console.log('IV from DB (hex):', file.iv);
        console.log('IV buffer length:', iv.length);
        console.log('Auth tag from DB (hex):', file.auth_tag);
        console.log('Auth tag buffer length:', authTag.length);
        
        // Create decipher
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
        console.error("Download error:", error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
});

// Backend API endpoint
// Backend API endpoint
router.get("/get-consultation-reports", userAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    // Get consultation reports from consultation_reports table
    const consultationReports = await execute(`
      SELECT 
        cr.*,
        a.appointment_date,
        a.appointment_time,
        c.full_name as consultant_name,
        c.category as consultant_specialty,
        c.profile_picture as consultant_image,
        CONCAT('${process.env.CLIENT_URL}', cr.file_path) as download_url,
        CASE 
          WHEN cr.type = 'geneticist' THEN 'Geneticist Report'
          WHEN cr.type = 'nutritionist' THEN 'Nutritionist Report'
          ELSE 'Consultation Report'
        END as report_type_display,
        DATE_FORMAT(cr.uploaded_at, '%Y-%m-%d %H:%i:%s') as formatted_date
      FROM consultation_reports cr
      INNER JOIN appointments a ON cr.appointment_id = a.id
      INNER JOIN consultants c ON cr.consultant_id = c.id
      WHERE cr.user_id = ? 
        AND cr.visible = 1
      ORDER BY cr.uploaded_at DESC
    `, [userId]);

    // Format the response to match your frontend structure
    const formattedReports = consultationReports.map(report => ({
      id: report.id,
      type: 'consultation_report',
      category: 'consultation_report',
      report_type: report.type, // 'geneticist' or 'nutritionist'
      original_name: report.report_title || `${report.report_type_display}.pdf`,
      description: report.report_summary,
      download_url: report.download_url,
      created_at: report.uploaded_at,
      formatted_date: report.formatted_date,
      consultant_name: report.consultant_name,
      consultant_specialty: report.consultant_specialty,
      appointment_date: report.appointment_date,
      file_path: report.file_path,
      // Add metadata for display
      metadata: {
        consultant: report.consultant_name,
        specialty: report.consultant_specialty,
        appointment_date: report.appointment_date,
        report_type: report.type
      }
    }));

    res.json({
      success: true,
      data: formattedReports,
      count: formattedReports.length
    });

  } catch (error) {
    console.error("Error fetching consultation reports:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching consultation reports"
    });
  }
});

// Additional endpoint for downloading consultation report files
router.get("/download-consultation-report/:reportId", userAuth, async (req, res) => {
  const userId = req.user.id;
  const reportId = req.params.reportId;

  try {
    // Verify the report belongs to the user
    const reportRows = await execute(`
      SELECT cr.*, 
             c.full_name as consultant_name,
             a.appointment_date
      FROM consultation_reports cr
      INNER JOIN appointments a ON cr.appointment_id = a.id
      INNER JOIN consultants c ON cr.consultant_id = c.id
      WHERE cr.id = ? AND cr.user_id = ? AND cr.visible = 1
    `, [reportId, userId]);

    if (reportRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found or access denied"
      });
    }

    const report = reportRows[0];
    const filePath = path.join(__dirname, '..', '../server/', report.file_path);
    console.log(filePath)

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Report file not found"
      });
    }

    // Set headers and send file
    const fileName = report.report_title || 
                    `${report.type}_report_${report.appointment_id}.pdf`;

    // Set proper headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', fs.statSync(filePath).size);
    
    // Read and send the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error("Error downloading consultation report:", error);
    res.status(500).json({
      success: false,
      message: "Error downloading report"
    });
  }
});
router.get("/get-user-questionnaire", async (req, res) => {
    try {
        const sections = await execute("SELECT * FROM sections ORDER BY id ASC");
        const questions = await execute("SELECT * FROM questions ORDER BY id ASC");
        const options = await execute("SELECT * FROM options ORDER BY id ASC");

        const sectionData = sections.map(section => {
            const sectionQuestions = questions
                .filter(q => q.section_id === section.id)
                .map(q => ({
                    ...q,
                    options: options.filter(opt => opt.question_id === q.id)
                }));

            return {
                id: section.id,
                title: section.title,
                questions: sectionQuestions
            };
        });

        res.status(200).json({ success: true, data: sectionData });
    } catch (error) {
        console.error("Error fetching questionnaire:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch questionnaire data",
            error: error.message,
        });
    }
});

router.post("/save-user-questionnaire", userAuth, async (req, res) => {
  try {
    const { id: userId } = req.user;
    const { section_id, responses } = req.body;

    if (!section_id || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ success: false, message: "Invalid data" });
    }

    for (const r of responses) {
      // 🧠 Fix: handle text answers stored as { value: "..." }
      const answerText = typeof r.answer_text === "object"
        ? r.answer_text.value
        : r.answer_text;

      await execute(
        `INSERT INTO user_answers (user_id, section_id, question_id, answer_text)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE answer_text = VALUES(answer_text)`,
        [userId, section_id, r.question_id, answerText]
      );
    }
    await sendNotification({
      role: "user",
      category: "questionnaire Form", // Match frontend category
      title: "Questionnaire Form Completed",
      description: `You have successfully completed the questionnaire form for section ${section_id}.`,
      userId: userId,
      route: "/user/questionnaire"
    });
    res.status(200).json({ success: true, message: "Responses saved successfully" });
  } catch (error) {
    console.error("Error saving responses:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


router.get("/get-user-answers/:sectionId", userAuth, async (req, res) => {
    try {
        const { id: userId } = req.user;
        const { sectionId } = req.params;

        const rows = await execute(
            `SELECT question_id, answer_text FROM user_answers
       WHERE user_id = ? AND section_id = ?`,
            [userId, sectionId]
        );

        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error("Error fetching saved responses:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
});


router.get('/getMyAppointments', userAuth, async (req, res) => {
    try {
        const { id: userId } = req.user;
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
                a.name as appointment_name,
                c.id as consultant_id,
                c.full_name as consultant_name,
                c.category as consultant_category,
                c.specialization as consultant_specialty
            FROM appointments a
            LEFT JOIN consultants c ON a.consultant_id = c.id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
            [userId]
        );
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching appointments' });
    }
});
router.get('/getAvailableSlots', userAuth, async (req, res) => {
    try {
        const { category, date } = req.query;
        if (!category || !date) {
            return res.status(400).json({ success: false, message: 'Category and date required' });
        }
        const rows = await execute(
            `SELECT appointment_time FROM appointments 
             WHERE category = ? AND appointment_date = ? AND status = 'available'`,
            [category, date]
        );
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching available slots' });
    }
});



router.get('/getAppointmentDetails/:id', userAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Fetch appointment
        const [appointment] = await execute(
            `SELECT * FROM appointments WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        // Fetch reports + linked file details - UPDATED to match your table structure
        const reports = await execute(
            `SELECT 
                cr.id AS report_id,
                cr.report_title,
                cr.report_summary,
                cr.visible,
                cr.notify,
                cr.uploaded_at,
                cr.file_path,
                f.id AS file_id,
                f.original_name,
                f.mime_type,
                f.stored_name,
                f.size_bytes,
                f.created_at AS file_created_at
            FROM consultation_reports cr
            LEFT JOIN files f ON cr.file_id = f.id
            WHERE cr.appointment_id = ?`,
            [id]
        );

        res.status(200).json({
            success: true,
            appointment,
            report: reports[0] || null  // return the first report, or you can send all: reports
        });
    } catch (error) {
        console.error("Error fetching appointment details:", error);
        res.status(500).json({ success: false, message: 'Error fetching appointment details' });
    }
});

router.get('/getTestStatus', userAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        const [test] = await execute(
            `SELECT status FROM quotes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
            [userId]
        );
        
        // Map status to user-friendly messages
        const statusMap = {
            'pending': 'Not Started',
            'quoted': 'Quote Ready',
            'paid': 'Payment Complete',
            'processing': 'Processing Order',
            'shipped': 'Kit Shipped',
            'delivered': 'Kit Delivered',
            'kit_ordered': 'Kit Ordered',
            'kit_registered': 'Kit Registered',
            'kit_received': 'Kit Received',
            'dna_sequencing': 'DNA Sequencing',
            'report_ready': 'Report Ready'
        };
        
        const status = test ? test.status : 'pending';
        const displayStatus = statusMap[status] || status;
        
        res.status(200).json({ 
            success: true, 
            status: displayStatus,
            rawStatus: status
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching test status' });
    }
});
router.get('/check-consultation-status', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        // Check if user has any completed consultations
        const [completedConsultations] = await execute(
            `SELECT COUNT(*) AS total 
             FROM appointments a
             LEFT JOIN consultation_reports r ON a.id = r.appointment_id
             WHERE a.user_id = ? 
             AND a.status = 'completed' 
             AND r.id IS NOT NULL`,
            [userId]
        );
        // console.log("completedConsultations : ",completedConsultations)
        return res.status(200).json({
            success: true,
            hasCompletedConsultation: completedConsultations.total > 0
        });
    } catch (err) {
        console.error('Error checking consultation status:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to check consultation status'
        });
    }
});
router.get('/payment/check-valid-purchase', userAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Check for completed payments in the last 24 hours (adjust as needed)
    const validPayment = await Payment.findOne({
      where: {
        userId: userId,
        status: 'completed',
        createdAt: {
          [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // 24 hours
        }
      }
    });

    res.json({ hasValidPurchase: !!validPayment });
  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
router.get('/get-consultation-reports', userAuth, async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch reports along with kit_number and category
        const reports = await execute(
            `SELECT cr.id, cr.file_path, cr.report_summary, cr.uploaded_at, cr.visible, cr.notify,
                    u.kit_number, a.category
             FROM consultation_reports cr
             JOIN appointments a ON cr.appointment_id = a.id
             JOIN users u ON a.user_id = u.id
             WHERE a.user_id = ? AND cr.visible = 1`,
            [userId]
        );

        // Modify reports to include formatted report_name
        const formattedReports = reports.map((report) => {
            // Extract the file extension
            const extension = report.file_path.split('.').pop();
            // Build the new name
            const report_name = `${report.kit_number}_${report.category}.${extension}`;
            return { ...report, report_name };
        });

        res.status(200).json({ success: true, reports: formattedReports });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ success: false, message: 'Error fetching reports' });
    }
});

router.get('/get-all-quotes', userAuth, async (req, res) => {
    const userId = req.user.id;

    try {
        const quotes = await execute(`SELECT * FROM quotes WHERE user_id = ? ORDER BY created_at DESC`, [userId]);

        if (quotes.length == 0) {
            return res.status(404).json({ success: false, message: 'No active quote found.' });
        }

        return res.status(200).json({ success: true, quotes: quotes });
    } catch (err) {
        console.error('Error fetching active quote:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch active quote.'
        });
    }
});

router.get('/getUserAnswers', userAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        const answers = await execute(
            `SELECT * FROM user_answers WHERE user_id = ?`,
            [userId]
        );

        res.status(200).json({ success: true, answers });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching user answers' });
    }
});

router.post('/assign-referrals', async (req, res) => {
  try {
    const users = await execute(`SELECT id FROM users`);

    for (const user of users) {
      let referralCode;
      let isUnique = false;

      while (!isUnique) {
        referralCode = generateReferralCode();
        const check = await execute(`SELECT id FROM users WHERE referral_code = ?`, [referralCode]);
        if (check.length === 0) isUnique = true;
      }

      await execute(`UPDATE users SET referral_code = ? WHERE id = ?`, [referralCode, user.id]);
    }

    res.json({ message: 'Referral codes assigned successfully!' });
  } catch (err) {
    console.error('Assign referral error:', err);
    res.status(500).json({ message: 'Failed to assign referral codes' });
  }
});

router.post("/check-referral", async (req, res) => {
  try {
    const { referralCode } = req.body;

    // 🧩 Validate input
    if (!referralCode || typeof referralCode !== "string") {
      return res.status(400).json({
        success: false,
        message: "Referral code is required and must be a string.",
      });
    }

    // 🔍 Fetch coupon/referral details
    const query = `
      SELECT id, code, type, discount_percent, max_uses, used_count, 
             status, start_date, end_date, referral_user_id
      FROM coupons
      WHERE code = ?
      LIMIT 1
    `;
    const [coupon] = await execute(query, [referralCode]);

    // ❌ Not found
    if (!coupon) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: "Invalid or non-existent referral code.",
      });
    }

    // ❌ Inactive
    if (coupon.status !== "active") {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "This referral code is currently inactive.",
      });
    }

    // ❌ Expired or not yet started
    const now = new Date();
    const startDate = coupon.start_date ? new Date(coupon.start_date) : null;
    const endDate = coupon.end_date ? new Date(coupon.end_date) : null;

    if ((startDate && now < startDate) || (endDate && now > endDate)) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "This referral code has expired or is not yet active.",
      });
    }

    // ❌ Max uses reached
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "This referral code has reached its maximum usage limit.",
      });
    }

    // ✅ Valid coupon/referral
    return res.status(200).json({
      success: true,
      valid: true,
      message: "Referral/coupon code is valid and active.",
      data: {
        code: coupon.code,
        type: coupon.type,
        discountPercent: coupon.discount_percent,
        referralUserId: coupon.referral_user_id || null,
      },
    });

  } catch (error) {
    console.error("Referral/coupon check error:", error);
    return res.status(500).json({
      success: false,
      valid: false,
      message: "Internal server error while checking referral/coupon code.",
      error: error.message,
    });
  }
});

router.get("/get-user-orders", userAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    // ✅ Include all statuses (paid, processing, shipped, delivered, cancelled, and DNA-related)
    const quotes = await execute(
      `SELECT q.id AS quote_id, q.status AS order_status, q.created_at,
              s.first_name, s.last_name, s.email, s.country_code, s.phone_number,
              s.country, s.flat_house, s.address, s.city, s.state, s.postal_code, s.landmark,
              t.amount AS payment_amount, t.currency AS payment_currency, 
              t.provider AS payment_provider, t.status AS payment_status, t.created_at AS payment_date
       FROM quotes q
       LEFT JOIN quote_shipping_details s ON q.id = s.quote_id
       LEFT JOIN transactions t ON q.id = t.quote_id
       WHERE q.user_id = ?
         AND q.status IN (
           'paid', 'processing', 'shipped', 'delivered', 'cancelled',
           'kit_ordered', 'kit_registered', 'kit_received', 'dna_sequencing', 'report_ready'
         )
       ORDER BY q.created_at DESC`,
      [userId]
    );

    if (!quotes.length) {
      return res.status(200).json({
        success: true,
        message: "No orders found.",
        data: [],
      });
    }

    const orders = await Promise.all(
      quotes.map(async (quote) => {
        const items = await execute(
          `SELECT qi.id AS item_id, qi.package_id, qi.category_id, qi.price, qi.status,
                  hp.name AS package_name, hp.description AS package_description
           FROM quote_items qi
           LEFT JOIN health_packages hp ON qi.package_id = hp.package_id
           WHERE qi.quote_id = ?`,
          [quote.quote_id]
        );

        return {
          order_id: quote.quote_id,
          order_status: quote.order_status,
          order_date: quote.created_at,
          payment: {
            amount: quote.payment_amount,
            currency: quote.payment_currency,
            provider: quote.payment_provider,
            status: quote.payment_status,
            date: quote.payment_date,
          },
          shipping: {
            name: `${quote.first_name || ""} ${quote.last_name || ""}`.trim(),
            email: quote.email,
            phone: `${quote.country_code || ""}${quote.phone_number || ""}`,
            address: `${quote.flat_house || ""}, ${quote.address || ""}, ${quote.city || ""}, ${quote.state || ""} - ${quote.postal_code || ""}`,
            country: quote.country,
            landmark: quote.landmark,
          },
          items,
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (err) {
    console.error("Error fetching user orders:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user orders.",
    });
  }
});
const googleCalendarService = require('../services/googleCalendarService');

router.post('/bookAppointment', userAuth, async (req, res) => {
  try {
    const {
      consultant_id,
      appointment_date,
      appointment_time,
      timezone,
      meeting_link = 'https://default-meeting-link.com',
      category,
    } = req.body;

    console.log("Booking appointment with data:", req.body);
    const { id: user_id, email } = req.user;

    // 🧩 Validate required fields
    if (
      !consultant_id ||
      !appointment_date ||
      !appointment_time ||
      !timezone ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }
    const isReportReady= await execute(
      `SELECT * FROM files 
     WHERE user_id = ? AND category = 'dna'`,
      [user_id]
    );
    console.log("isReportReady:", isReportReady);
    if (isReportReady.length <= 0) {
      return res.status(203).json({
        success: false,
        message: "Your DNA report is not ready yet. Cannot book appointment.",
      });
    }
    // 🕒 Step 1: Find the matching slot
    const [slot] = await execute(
      `SELECT id, status FROM slots 
       WHERE consultant_id = ? 
         AND slot_date = ? 
         AND start_time <= ? 
         AND end_time >= ?`,
      [consultant_id, appointment_date, appointment_time, appointment_time]
    );

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "No slot found for this consultant at the selected time.",
      });
    }

    if (slot.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "This slot is not available.",
      });
    }

    // 🧭 Step 2: Ensure no appointment already exists for the same consultant/date/time
    const [existingAppointment] = await execute(
      `SELECT id FROM appointments 
       WHERE consultant_id = ? 
         AND appointment_date = ? 
         AND appointment_time = ? 
         AND status = 'booked'`,
      [consultant_id, appointment_date, appointment_time]
    );

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "An appointment is already booked for this time.",
      });
    }

    // 🧾 Step 3: Mark slot as booked
    await execute(`UPDATE slots SET status = 'booked' WHERE id = ?`, [slot.id]);

    // 🧩 Step 4: Fetch user's name (optional)
    const [userData] = await execute(`SELECT full_name FROM users WHERE id = ?`, [user_id]);
    const name = userData?.full_name || "User";

    // 🗓️ Step 5: Create appointment record
    await execute(
      `INSERT INTO appointments 
        (user_id, consultant_id, slot_id, appointment_date, appointment_time, timezone, meeting_link, status, category, name, email)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'booked', ?, ?, ?)`,
      [
        user_id,
        consultant_id,
        slot.id, // ✅ slot_id derived automatically
        appointment_date,
        appointment_time,
        timezone,
        meeting_link,
        category,
        name,
        email,
      ]
    );
    const appointmentDateTime = new Date(`${appointment_date}T${appointment_time}`);
    const formattedDate = appointmentDateTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const formattedTime = appointmentDateTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });

    await sendNotification({
      role: "user",
      category: "consultation upcoming", // Match frontend category
      title: "Consultation Booked Successfully",
      description: `Your ${category} consultation is scheduled for ${formattedDate} at ${formattedTime} (${timezone}).`,
      userId: user_id,
      route: "/user/appointments"
    });
    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
    });
  } catch (error) {
    console.error("Error booking appointment:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while booking appointment.",
    });
  }
});





router.post("/apply-referral-or-coupon",userAuth,  async (req, res) => {
  try {
    const {  code } = req.body;
      const user_id = req.user.id;
    if (!user_id || !code) {
      return res.status(400).json({ message: "Missing parameters" });
    }

    // 1️⃣ Check if the coupon/referral code exists and is active
    const checkCode = await execute(
      "SELECT * FROM coupons WHERE code = ? AND status = 'active' LIMIT 1",
      [code]
    );

    if (checkCode.length === 0) {
      return res.status(404).json({ message: "Invalid or expired code" });
    }

    const coupon = checkCode[0];

    // 2️⃣ Check if coupon usage limit is reached
    if (coupon.used_count >= coupon.max_uses) {
      return res.status(400).json({ message: "Coupon usage limit reached" });
    }

    // // 3️⃣ Prevent the same user from reusing the code
    // const alreadyUsed = await execute(
    //   "SELECT id FROM user_coupon_usage WHERE user_id = ? AND coupon_id = ?",
    //   [user_id, coupon.id]
    // );

    // if (alreadyUsed.length > 0) {
    //   return res.status(400).json({ message: "You have already used this code" });
    // }

    // // 4️⃣ Record usage by user
    // await execute(
    //   "INSERT INTO user_coupon_usage (user_id, coupon_id, used_at) VALUES (?, ?, NOW())",
    //   [user_id, coupon.id]
    // );

    // 5️⃣ Increment used_count
    await execute("UPDATE coupons SET used_count = used_count + 1 WHERE id = ?", [coupon.id]);

    // 6️⃣ Respond with discount info
    res.json({
      message: "Code applied successfully!",
      data: {
        code: coupon.code,
        discount_percent: coupon.discount_percent,
        type: coupon.type,
      },
    });
  } catch (err) {
    console.error("Apply code error:", err);
    res.status(500).json({ message: "Failed to apply code" });
  }
});

// ✅ Get Consultant Availability by ID
router.get( "/getConsultantAvailabilityById/:id" ,  async (req, res) => {
  try {
    const { id } = req.params; // consultant_id
    const { date } = req.query; // optional — when user clicks a specific date

    const today = moment().startOf("day");
    const endDate = today.clone().add(14, "days").endOf("day");

    // Fetch all available slots within the next 14 days
    const slots = await execute(
      `SELECT id, slot_date, start_time, end_time, status 
       FROM slots 
       WHERE consultant_id = ? 
       AND slot_date BETWEEN ? AND ? 
       AND status = 'available'
       ORDER BY slot_date, start_time`,
      [id, today.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")]
    );

    if (!slots.length) {
      return res.json({
        success: true,
        data: [],
        message: "No available slots for this consultant",
      });
    }

    // Group slots by date
    const grouped = {};
    for (const slot of slots) {
      const dateKey = moment(slot.slot_date).format("YYYY-MM-DD");
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push({
        id: slot.id,
        start_time: slot.start_time,
        end_time: slot.end_time,
      });
    }

    // If frontend requests specific date (for times)
    if (date) {
      const times = grouped[date] || [];
      return res.json({
        success: true,
        data: times.map((t) => `${t.start_time}`), // e.g., ['10:00', '11:00']
      });
    }

    // Otherwise, return all dates (for "Select Date" section)
    const result = Array.from({ length: 14 }, (_, i) => {
      const current = today.clone().add(i, "days");
      const dateStr = current.format("YYYY-MM-DD");
      return {
        date: dateStr,
        day: current.date(),
        weekday: current.format("ddd"),
        month: current.format("MMM"),
        slots: grouped[dateStr]?.length || 0,
      };
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error fetching consultant availability:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
}
);
router.get("/conversations", userAuth, async (req, res) => {
  try {
    console.log("getUserConversations called", req.user);

    // 🧩 Step 1: Validate logged-in user
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not found in request.",
      });
    }

    const userId = req.user.id;

    // 🧩 Step 2: Validate user exists (safe check)
    const [userExists] = await execute("SELECT id FROM users WHERE id = ? LIMIT 1", [userId]);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // 🧩 Step 3: Fetch only distinct consultants with their latest message and appointment
    const query = `
      SELECT 
        c.id AS consultant_id,
        c.full_name AS consultant_name,
        c.profile_picture AS consultant_image,

        -- 🧠 Latest appointment_id for this consultant-user pair
        (
          SELECT a2.id 
          FROM appointments a2
          WHERE a2.user_id = a.user_id AND a2.consultant_id = a.consultant_id
          ORDER BY a2.created_at DESC
          LIMIT 1
        ) AS appointment_id,

        -- 💬 Latest message content
        (
          SELECT m2.content 
          FROM messages m2
          JOIN appointments a3 ON m2.appointment_id = a3.id
          WHERE a3.user_id = a.user_id AND a3.consultant_id = a.consultant_id
          ORDER BY m2.created_at DESC
          LIMIT 1
        ) AS last_message,

        -- ⏰ Latest message time
        (
          SELECT m3.created_at 
          FROM messages m3
          JOIN appointments a4 ON m3.appointment_id = a4.id
          WHERE a4.user_id = a.user_id AND a4.consultant_id = a.consultant_id
          ORDER BY m3.created_at DESC
          LIMIT 1
        ) AS last_message_time

      FROM appointments a
      JOIN consultants c ON a.consultant_id = c.id
      WHERE a.user_id = ?
      GROUP BY c.id, c.full_name, c.profile_picture
      ORDER BY last_message_time DESC;
    `;

    const conversations = await execute(query, [userId]);

    // 🧩 Step 4: Handle no results
    if (!conversations || conversations.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No conversations found.",
        data: [],
      });
    }

    // 🧩 Step 5: Format clean response
    res.status(200).json({
      success: true,
      message: "Conversations fetched successfully.",
      total: conversations.length,
      data: conversations.map((c) => ({
        appointment_id: c.appointment_id,
        consultant_id: c.consultant_id,
        consultant_name: c.consultant_name,
        consultant_image: c.consultant_image,
        last_message: c.last_message || "No messages yet.",
        last_message_time: c.last_message_time,
      })),
    });
  } catch (error) {
    console.error("getUserConversations error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
});

router.get("/messages/:appointment_id",userAuth, async (req, res) => {
  try {
    const { appointment_id } = req.params;
    const { id: userId } = req.user;

    const [appointment] = await execute("SELECT * FROM appointments WHERE id = ?", [appointment_id]);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (appointment.user_id !== userId)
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
    console.error("getUserMessages error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
router.post("/sendMessage",userAuth, async (req, res) => {
  try {
    console.log("sendMessage called with body:", req.user);
    const { appointment_id, content } = req.body;
    const { id: userId } = req.user;

    if (!appointment_id || !content)
      return res.status(400).json({ message: "Invalid data" });

    const [appointment] = await execute("SELECT * FROM appointments WHERE id = ?", [appointment_id]);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (appointment.user_id !== userId)
      return res.status(403).json({ message: "Unauthorized" });

    const result=await execute(
      `INSERT INTO messages (appointment_id, user_id, consultant_id, sender_type, content, is_read, created_at)
       VALUES (?, ?, ?, 'user', ?, 0, NOW())`,
      [appointment_id, appointment.user_id, appointment.consultant_id, content]
    );
const [newMessage] = await execute(
      "SELECT id, appointment_id, sender_type, content, created_at FROM messages WHERE id = ?",
      [result.insertId]
    );
    res.json({ success: true, message: "Message sent successfully",data:newMessage });
  } catch (error) {
    console.error("sendUserMessage error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
router.get('/get-consultant', userAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get the most recent booked appointment with consultant name
        const [appointment] = await execute(
            `SELECT name, category 
             FROM appointments 
             WHERE user_id = ? 
             AND status IN ('confirmed', 'completed', 'booked')
             ORDER BY appointment_date DESC, appointment_time DESC 
             LIMIT 1`,
            [userId]
        );
        
        res.status(200).json({ 
            success: true, 
            data: appointment || { name: 'Jems Smith', category: 'Geneticist' }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching consultant' });
    }
});
router.get('/check-kit-purchase', userAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Check if user has any DNA test purchase in quotes
        const [dnaTest] = await execute(
            `SELECT * FROM quotes 
             WHERE user_id = ? 
             AND status IN ('paid', 'processing', 'shipped', 'delivered', 
                           'kit_ordered', 'kit_registered', 'kit_received', 
                           'dna_sequencing', 'report_ready')
             ORDER BY created_at DESC 
             LIMIT 1`,
            [userId]
        );
        
        const hasPurchased = Boolean(dnaTest);
        
        return res.status(200).json({
            success: true,
            hasPurchased: hasPurchased,
            kitInfo: dnaTest || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error checking kit purchase' });
    }
});

module.exports = { router };
