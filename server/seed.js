require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./config/db');

(async () => {
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await db.query(
        `INSERT INTO users (fname, lname, email, username, password_hash, role)
        VALUES ('Super', 'Admin', 'admin@example.com', 'superadmin', ?, 'superadmin')`,
        [hashedPassword]
    );
    console.log('Super admin user created successfully.');
    await db.end();
})();