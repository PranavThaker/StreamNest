import { useState } from "react"
import { Link, useLocation } from "react-router"
import chess from "../art/chess.svg"
import ride from "../art/ride.svg"
import vase from "../art/vase.svg"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import Field from "../components/Field"
import { Logo } from "../components/Layout"
import { useTitle } from "../hooks"

export default function Login() {
    useTitle("Log in")
    const { login } = useAuth()
    const { state } = useLocation()
    const [name, setName] = useState(state?.username ?? "")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        setError("")
        setBusy(true)
        try {
            await login(name, password) // GuestsOnly then moves on to the right page
        } catch (err) {
            // The same words for both cases, so the form doesn't reveal who has an account.
            const wrong = err.status === 401 || err.status === 404
            setError(wrong ? "That username and password don't match." : err.message)
            setBusy(false)
        }
    }

    return (
        <main className="page">
            <Logo />
            <div className="columns">
                <section className="tile auth-hero tint-butter major">
                    <p className="auth-line">Videos from people worth following.</p>
                    <div className="fan" aria-hidden="true"><img src={chess} alt="" /><img src={vase} alt="" /><img src={ride} alt="" /></div>
                </section>
                <form className="tile auth-form tint-white" onSubmit={submit}>
                    <h1>Log in</h1>
                    {state?.username && <p>Your channel is ready. Log in to open it.</p>}
                    <Field label="Email or username" autoComplete="username" autoCapitalize="none" required value={name} onChange={(e) => setName(e.target.value)} />
                    <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <Button kind="primary" type="submit" big busy={busy}>{busy ? "Logging in" : "Log in"}</Button>
                    <p>New here? <Link to="/register">Create your channel</Link></p>
                </form>
            </div>
        </main>
    )
}
