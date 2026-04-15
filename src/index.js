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

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "pages", "movies.html"));
});

app.get("/movie/:id", authenticate, (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// get all movies
app.get("/api/movies", async (req, res) => {
  const result = await pool.query("SELECT * FROM movies ORDER BY id");
  res.send(result.rows);
});

// get all seats with booking status for a specific movie
app.get("/seats", async (req, res) => {
  const { movieId } = req.query;

  if (!movieId) {
    return res.status(400).json({ error: "movieId query param is required" });
  }

  const sql = `
    SELECT s.id, s.number,
      CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END AS isbooked,
      u.name AS booked_by
    FROM seats s
    LEFT JOIN bookings b ON b.seat_id = s.id AND b.movie_id = $1
    LEFT JOIN users u ON u.id = b.user_id
    ORDER BY s.number
  `;
  const result = await pool.query(sql, [movieId]);
  res.send(result.rows);
});

// book a seat
app.post("/book-seat", authenticate, async (req, res) => {
  const conn = await pool.connect();
  try {
    const { seatId, movieId } = req.body;
    const userName = req.user.name;
    const userId = req.user.id;

    if (!seatId || !movieId) {
      return res.status(400).json({ success: false, message: "seatId and movieId are required" });
    }

    await conn.query("BEGIN");

    // check if this seat is already booked for this movie
    const sql = "SELECT * FROM bookings WHERE seat_id = $1 AND movie_id = $2 FOR UPDATE";
    const result = await conn.query(sql, [seatId, movieId]);

    if (result.rowCount > 0) {
      await conn.query("ROLLBACK");
      return res.status(409).json({ success: false, message: "Seat already booked for this movie" });
    }

    // insert booking record
    await conn.query(
      "INSERT INTO bookings (seat_id, user_id, movie_id) VALUES ($1, $2, $3)",
      [seatId, userId, movieId]
    );

    await conn.query("COMMIT");

    ApiResponse.ok(res, "Seat booked successfully", { booked_by: userName });
  } catch (ex) {
    await conn.query("ROLLBACK");
    console.log(ex);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    conn.release();
  }
});

// global error handler
app.use(errorHandler);

app.listen(port, () => console.log("Server starting on port: " + port));


export { pool };