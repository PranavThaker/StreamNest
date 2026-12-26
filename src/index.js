import connectDB from "./db/index.js";
import { app } from "./app.js";

connectDB()
    .then(() => {
        const port = process.env.PORT || 8000
        app.listen(port, (error) => {
            if (error) {
                console.error("Server failed to start:", error)
                process.exit(1)
            }
            console.log(`Server is running at port: ${port}`)
        })
    })
