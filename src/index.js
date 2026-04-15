import dotenv from 'dotenv';
dotenv.config();

import express from "express";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import cookieParser from 'cookie-parser';
import authRouter from "./auth/routes.js"
import errorHandler from './middlewares/errorHandler.js';
import { authenticate } from './middlewares/auth.middleware.js';
import ApiResponse from './utils/ApiResponse.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const port = process.env.PORT || 8080;

// Equivalent to mongoose connection
// Pool is nothing but group of connections
// If you pick one connection out of the pool and release it
// the pooler will keep that connection open for sometime to other clients to reuse
const pool = new pg.Pool({
  host: "localhost",
  port: process.env.POSTGRES_PORT,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  max: 20,
  connectionTimeoutMillis: 0,
  idleTimeoutMillis: 0,
});

const app = new express();
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded());
app.use(cors());
app.use("/styles", express.static(path.join(__dirname, "styles")));

app.use("/auth", authRouter);



app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "pages", "login.html"));
})

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "pages", "register.html"));
})


app.get("/", authenticate, (req, res) => {
  res.sendFile(__dirname + "/index.html");
});
//get all seats
app.get("/seats", async (req, res) => {
  const sql = `
    SELECT s.id, s.number, s.isbooked, u.name AS booked_by
    FROM seats s
    LEFT JOIN bookings b ON b.seat_id = s.id
    LEFT JOIN users u ON u.id = b.user_id
  `;
  const result = await pool.query(sql);
  res.send(result.rows);
});

// book a seat
app.post("/book-seat", authenticate, async (req, res) => {
  const conn = await pool.connect();
  try {
    const { seatId } = req.body;
    const userName = req.user.name;
    const userId = req.user.id;

    if (!seatId) {
      return res.status(400).json({ success: false, message: "seatId is required" });
    }

    // payment integration should be here
    // verify payment

    //begin transaction
    // KEEP THE TRANSACTION AS SMALL AS POSSIBLE
    await conn.query("BEGIN");

    //getting the row to make sure it is not booked
    /// $1 is a variable which we are passing in the array as the second parameter of query function,
    // Why do we use $1? -> this is to avoid SQL INJECTION
    // (If you do ${id} directly in the query string,
    // then it can be manipulated by the user to execute malicious SQL code)
    const sql = "SELECT * FROM seats WHERE id = $1 AND isbooked = 0 FOR UPDATE";
    const result = await conn.query(sql, [seatId]);

    //if no rows found then the operation should fail can't book
    // This shows we Do not have the current seat available for booking
    if (result.rowCount === 0) {
      await conn.query("ROLLBACK");
      return res.status(409).json({ success: false, message: "Seat already booked" });
    }

    //if we get the row, we are safe to update
    const sqlU = "UPDATE seats SET isbooked = 1 WHERE id = $1";
    await conn.query(sqlU, [seatId]);

    // Also insert a record in the bookings table
    await conn.query("INSERT INTO bookings (seat_id, user_id) VALUES ($1, $2)", [seatId, userId]);

    //end transaction by committing
    await conn.query("COMMIT");

    ApiResponse.ok(res, "Seat booked successfully", { booked_by: userName });
  } catch (ex) {
    await conn.query("ROLLBACK");
    console.log(ex);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    conn.release(); // release the connection back to the pool (so we do not keep the connection open unnecessarily)
  }
});

// global error handler
app.use(errorHandler);

app.listen(port, () => console.log("Server starting on port: " + port));


export { pool };