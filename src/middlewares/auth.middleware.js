import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";


export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
        console.log("First Step");

        if (!token) {
            throw new ApiError(401, "Unauthorized request")
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        console.log("Second Step");

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
        console.log("Third Step");


        if (!user) {
            throw new ApiError(401, "Invalid Access Token")
        }

        // Creates user in request tag which can be used further by other middlewares or functions because in this case the user is limited to the verifyJWT method only so next method don't know who user is so in order to avoid that we store the user in req.user
        req.user = user

        next()
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid Access Token")
    }


})