import * as AuthService from "./service.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

export async function register (req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) throw ApiError.badRequest("All fields are required");
    await AuthService.register({ name, email, password });

    res.redirect("/login");
    // ApiResponse.ok(res, "user registered successfully", {name, email});
}

export async function login (req, res) {
    console.log(req.cookies);
    console.log(req.body);
    const { email, password } = req.body;
    if(!email || !password) {
        throw ApiError.badRequest("Email and password is required");
    }
    const token = await AuthService.login({ email, password });
    res.cookie("token", token)
    res.redirect("/");
}

