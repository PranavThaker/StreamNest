import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser";
import fs from "fs"
import { ApiError } from "./utils/ApiError.js"

const app = express();
app.use(cors(
    {
        origin: process.env.CORS_ORIGIN,
        credentials: true,
    }
))

app.use(express.json({
    limit: "16kb"
}))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(cookieParser())
app.use((req, res, next) => {
    req.body ??= {}
    next()
})

import userRouter from './routes/user.routes.js'
import healthcheckRouter from "./routes/healthcheck.routes.js"
import tweetRouter from "./routes/tweet.routes.js"
import subscriptionRouter from "./routes/subscription.routes.js"
import videoRouter from "./routes/video.routes.js"
import commentRouter from "./routes/comment.routes.js"
import likeRouter from "./routes/like.routes.js"
import playlistRouter from "./routes/playlist.routes.js"
import dashboardRouter from "./routes/dashboard.routes.js"

app.use("/api/v1/users", userRouter)
app.use("/api/v1/comments", commentRouter)
app.use("/api/v1/videos", videoRouter)
app.use("/api/v1/healthcheck", healthcheckRouter)
app.use("/api/v1/tweets", tweetRouter)
app.use("/api/v1/subscriptions", subscriptionRouter)
app.use("/api/v1/likes", likeRouter)
app.use("/api/v1/playlist", playlistRouter)
app.use("/api/v1/dashboard", dashboardRouter)

app.use((err, req, res, next) => {
    // A cancelled upload lists files that were never written, so they have no path
    const files = [req.file, ...Object.values(req.files || {}).flat()].filter((file) => file?.path)
    files.forEach((file) => fs.unlink(file.path, () => { }))
    if (req.aborted) return // the client has gone, so there is nobody to answer

    let status = err.statusCode || 500
    let message = err.message

    if (err.name === "CastError" || err.name === "BSONError") {
        status = 400
        message = "Invalid ID"
    }
    else if (err.name === "ValidationError" || err.name === "MulterError") {
        status = 400
    }
    else if (err.code === 11000) {
        status = 409
        message = `Already exists: ${Object.keys(err.keyValue || {}).join(", ")}`
    }
    else if (status >= 500 && !(err instanceof ApiError)) {
        message = "Internal server error"
    }
    if (status >= 500) console.error(err)

    return res.status(status).json({ statusCode: status, data: null, message, success: false })
})

export { app }
