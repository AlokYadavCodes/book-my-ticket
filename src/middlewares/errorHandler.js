import ApiError from "../utils/ApiError.js"

const errorHandler = (err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    console.log("------------------Unexpected Error------------------");
    console.log(err);
    return res.status(500).json({
        success: false,
        message: "Something went wrong",
    });
}

export default errorHandler;