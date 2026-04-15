import {pool} from '../index.js';
import bcrypt from "bcrypt";
import { generateAccessToken } from './utils/token-generator.js';
import ApiError from '../utils/ApiError.js';

export const register =  async ({name, email, password}) => {
    const alreadyExists = (await pool.query("SELECT EXISTS (SELECT 1 FROM users WHERE email = $1)", [email])).rows[0].exists;
    console.log(alreadyExists);
    if (alreadyExists) throw ApiError.conflict("user with this email already exists");

    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO users (name, email, password) VALUES ($1, $2, $3)", [name, email, passwordHash]);
}

export const login = async ({email, password}) => {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (result.rows.length === 0) {
        throw ApiError.notFound("Invalid credentials");
    }
    const user = result.rows[0];

    // check password
    const match = await bcrypt.compare(password, user.password);
    if (!match) throw ApiError.unauthorized("Invalid credentials");

    delete user.password;
    const token = generateAccessToken(user);
    return token;
}