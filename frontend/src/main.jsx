import { createRoot } from "react-dom/client"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import { AuthProvider, GuestsOnly, MembersOnly } from "./auth"
import Layout from "./components/Layout"
import { ToastProvider } from "./components/Toast"
import Channel from "./pages/Channel"
import Dashboard from "./pages/Dashboard"
import EditVideo from "./pages/EditVideo"
import History from "./pages/History"
import Home from "./pages/Home"
import Library from "./pages/Library"
import Liked from "./pages/Liked"
import Login from "./pages/Login"
import { Crash, NotFound } from "./pages/NotFound"
import Playlist from "./pages/Playlist"
import Playlists from "./pages/Playlists"
import Register from "./pages/Register"
import Settings from "./pages/Settings"
import Subscriptions from "./pages/Subscriptions"
import Upload from "./pages/Upload"
import Watch from "./pages/Watch"
import "./styles.css"

const router = createBrowserRouter([
    {
        errorElement: <Crash />,
        children: [
            {
                element: <GuestsOnly />,
                children: [
                    { path: "/login", element: <Login /> },
                    { path: "/register", element: <Register /> },
                ],
            },
            {
                element: <MembersOnly />,
                children: [{
                    element: <Layout />,
                    children: [
                        { path: "/", element: <Home /> },
                        { path: "/watch/:videoId", element: <Watch /> },
                        { path: "/channel/:username", element: <Channel /> },
                        { path: "/subscriptions", element: <Subscriptions /> },
                        { path: "/library", element: <Library /> },
                        { path: "/playlists", element: <Playlists /> },
                        { path: "/playlist/:playlistId", element: <Playlist /> },
                        { path: "/liked", element: <Liked /> },
                        { path: "/history", element: <History /> },
                        { path: "/upload", element: <Upload /> },
                        { path: "/edit/:videoId", element: <EditVideo /> },
                        { path: "/dashboard", element: <Dashboard /> },
                        { path: "/settings", element: <Settings /> },
                        { path: "*", element: <NotFound /> },
                    ],
                }],
            },
        ],
    },
])

// No <StrictMode>: in development it runs every effect twice, which would count each view twice.
createRoot(document.getElementById("root")).render(
    <ToastProvider>
        <AuthProvider>
            <RouterProvider router={router} />
        </AuthProvider>
    </ToastProvider>
)
