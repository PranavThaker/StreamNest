// require('dotenv').config({ path: './env' })
import dotenv from "dotenv"
import connectDB from "./db/index.js";
import { app } from "./app.js";

dotenv.config({ path: './env' })


connectDB()
    .then(() => {
        app.on("error", (error) => {
            console.log("Error : ", error);
            process.exit(1);
        })
        const port = process.env.PORT || 8000
        app.listen(port, (error) => {
            if (error) {
                console.error("Server failed to start:", error)
                process.exit(1)
            }
            console.log(`Server is running at port: ${port}`)
        })
    })
    .catch((err) => {
        console.log("MONGODB connection failed ", err);

    })















/*
1st Approach
import express from "express"
const app = express();

(async () => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        app.on("error", (error) => {
            console.log("ERROR: ", error);
            throw error
        })

        app.listen(process.env.PORT, () => {
            `Application is listening on port ${process.env.PORT}`
        })
    } catch (error) {
        console.error("Error: ", error)
        throw error
    }
})()
*/