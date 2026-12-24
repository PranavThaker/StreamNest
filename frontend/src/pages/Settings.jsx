import { useState } from "react"
import { api } from "../api"
import { useAuth } from "../auth"
import Avatar from "../components/Avatar"
import { Button } from "../components/Button"
import Field from "../components/Field"
import { PickButton } from "../components/FilePicker"
import { useToast } from "../components/Toast"
import { useTitle } from "../hooks"

function Looks() {
    const { user, setUser } = useAuth()
    const toast = useToast()
    const [busy, setBusy] = useState(null)

    const change = (what, save, done) => async (file) => {
        setBusy(what)
        try {
            setUser(await save(file))
            toast.show(done)
        } catch (error) { toast.error(error) } finally { setBusy(null) }
    }

    return (
        <section className="tile hero tint-white">
            {user.coverImage?.url
                ? <img className="hero-cover settings-cover" src={user.coverImage.url} alt="" />
                : <div className="hero-cover settings-cover" />}
            <div className="hero-body">
                <span className="hero-avatar"><Avatar user={user} size={112} ring={8} /></span>
                <div className="hero-text" style={{ fontSize: 16 }}><h2>How your channel looks</h2><span className="hint">People see these on your channel page.</span></div>
                <div className="row">
                    <PickButton disabled={!!busy} onPick={change("avatar", api.updateAvatar, "Picture updated")}>{busy === "avatar" ? "Uploading" : "Change picture"}</PickButton>
                    <PickButton disabled={!!busy} onPick={change("cover", api.updateCover, "Cover updated")}>{busy === "cover" ? "Uploading" : "Change cover"}</PickButton>
                </div>
            </div>
        </section>
    )
}

function Details() {
    const { user, setUser } = useAuth()
    const toast = useToast()
    const [fullname, setFullname] = useState(user.fullname)
    const [email, setEmail] = useState(user.email)
    const [busy, setBusy] = useState(false)

    const save = async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
            setUser(await api.updateAccount({ fullname: fullname.trim(), email: email.trim().toLowerCase() }))
            toast.show("Details saved")
        } catch (error) {
            toast.error(error.status === 409 ? new Error("Another account uses that email.") : error)
        } finally { setBusy(false) }
    }
    return (
        <form className="tile big-pad tint-white" onSubmit={save}>
            <h2>Your details</h2>
            <Field label="Full name" autoComplete="name" required pattern=".*\S.*" value={fullname} onChange={(e) => setFullname(e.target.value)} />
            <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <div style={{ marginTop: "auto" }}><Button type="submit" busy={busy}>Save details</Button></div>
        </form>
    )
}

function Password() {
    const toast = useToast()
    const [oldPassword, setOld] = useState("")
    const [newPassword, setNew] = useState("")
    const [errors, setErrors] = useState({})
    const [busy, setBusy] = useState(false)

    const save = async (e) => {
        e.preventDefault()
        if (!oldPassword) return setErrors({ old: "Enter your current password." })
        if (newPassword.trim().length < 8) return setErrors({ new: "Use at least 8 characters." })
        setErrors({})
        setBusy(true)
        try {
            await api.changePassword({ oldPassword, newPassword })
            setOld("")
            setNew("")
            toast.show("Password changed")
        } catch (error) {
            if (error.status === 400) setErrors({ old: "That isn't your current password." })
            else toast.error(error)
        } finally { setBusy(false) }
    }
    return (
        <form className="tile big-pad tint-white" onSubmit={save} noValidate>
            <h2>Password</h2>
            <Field label="Current password" type="password" autoComplete="current-password" error={errors.old} value={oldPassword} onChange={(e) => setOld(e.target.value)} />
            <Field label="New password" type="password" autoComplete="new-password" hint="At least 8 characters" error={errors.new} value={newPassword} onChange={(e) => setNew(e.target.value)} />
            <div style={{ marginTop: "auto" }}><Button type="submit" busy={busy}>Change password</Button></div>
        </form>
    )
}

export default function Settings() {
    useTitle("Settings")
    const { user, logout } = useAuth()
    const toast = useToast()
    return (
        <>
            <h1 className="page-title">Settings</h1>
            <Looks />
            <div className="columns"><Details /><Password /></div>
            <section className="tile tint-lilac"><div className="row between">
                <strong className="lead">Signed in as @{user.username}</strong>
                <Button kind="white" onClick={() => logout().catch(toast.error)}>Log out</Button>
            </div></section>
        </>
    )
}
