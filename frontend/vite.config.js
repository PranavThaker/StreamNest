import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
    plugins: [react()],
    // The backend only accepts requests from http://localhost:5173 (CORS_ORIGIN),
    // so fail loudly instead of quietly moving to another port.
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
})
