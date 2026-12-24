import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router"
import { api, setSessionEndHandler } from "./api"
import { ErrorState, PageLoading } from "./components/States"

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
    // status: "checking" | "ready" | "offline"
    const [status, setStatus] = useState("checking")
    const [user, setUser] = useState(null)

    const check = useCallback(async () => {
        setStatus("checking")
        try {
            setUser(await api.me())
            setStatus("ready")
        } catch (error) {
            setUser(null)
            setStatus(error.status === 401 ? "ready" : "offline")
        }
    }, [])

    useEffect(() => {
        setSessionEndHandler(() => setUser(null))
        check()
    }, [check])

    const login = useCallback(async (name, password) => {
        const key = name.includes("@") ? "email" : "username"
        const data = await api.login({ [key]: name.trim().toLowerCase(), password })
        setUser(data.user)
    }, [])

    const logout = useCallback(async () => {
        await api.logout().catch((error) => { if (error.status !== 401) throw error })
        setUser(null)
    }, [])

    const value = useMemo(() => ({ user, setUser, login, logout }), [user, login, logout])

    if (status === "checking") return <PageLoading />
    if (status === "offline") {
        return <main className="page narrow-page"><ErrorState error={{ status: 0 }} onRetry={check} /></main>
    }
    return <AuthContext value={value}>{children}</AuthContext>
}

// Pages that need a login send you to it, then bring you back to where you were going.
export function MembersOnly() {
    const { user } = useAuth()
    const location = useLocation()
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
    return <Outlet />
}

export function GuestsOnly() {
    const { user } = useAuth()
    const { state } = useLocation()
    if (user) return <Navigate to={state?.from ?? "/"} replace />
    return <Outlet />
}
