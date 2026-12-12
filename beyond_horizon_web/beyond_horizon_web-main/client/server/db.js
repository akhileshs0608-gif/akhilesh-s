const dotenv = require("dotenv").config();
const mysql = require('mysql2');

const connection = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    database: process.env.DATABASE_NAME,
    password: process.env.DATABASE_PASSWORD,
    dateStrings: true
})

const execute = async (sql, params) => {
    return new Promise((resolve, reject) => {
        connection.query(sql, params, (err, result) => {
            if (err) {
                reject(err);
            } else {
                resolve(result);
            }
        })
    })
}


module.exports = execute

// const dotenv = require("dotenv").config();
// const mysql = require('mysql2/promise');


// const pool = mysql.createPool({
//  host: 'localhost',
//  user: 'root',
//  database: process.env.DATABASE_NAME,
//  password: process.env.DATABASE_PASSWORD,
// });


// const execute = async (sql, params = []) => {
//  try {
//    const [rows] = await pool.execute(sql, params);
//    return rows;
//  } catch (err) {
//    throw err;
//  }
// };


// module.exports = execute;
