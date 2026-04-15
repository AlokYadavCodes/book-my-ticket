import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";


export const authenticate = (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
        res.redirect("/login");
    }
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded;   
        next();
    } catch (error) {
        res.redirect("/login");
    }   
};