import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { api } from "../api"
import Avatar from "../components/Avatar"
import { Button } from "../components/Button"
import Field from "../components/Field"
import { ImagePicker } from "../components/FilePicker"
import { Logo } from "../components/Layout"
import { usePreview, useTitle } from "../hooks"

function check({ fullname, username, email, password, avatar }) {
    const errors = {}
    if (!fullname.trim()) errors.fullname = "Tell people your name."
    if (!/^[a-z0-9._-]+$/i.test(username)) errors.username = "Use letters, numbers, dots, dashes or underscores."
    if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "That doesn't look like an email address."
    if (password.trim().length < 8) errors.password = "Use at least 8 characters."
    if (!avatar) errors.avatar = "Add a profile picture."
    return errors
}

export default function Register() {
    useTitle("Create your channel")
    const navigate = useNavigate()
    const [form, setForm] = useState({ fullname: "", username: "", email: "", password: "", avatar: null, coverImage: null })
    const [errors, setErrors] = useState({})
    const [busy, setBusy] = useState(false)
    const avatarUrl = usePreview(form.avatar)
    const coverUrl = usePreview(form.coverImage)

    const set = (key, value) => {
        setForm((f) => ({ ...f, [key]: value }))
        setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
    }
    const text = (key) => ({ value: form[key], error: errors[key], onChange: (e) => set(key, e.target.value) })

    const submit = async (e) => {
        e.preventDefault()
        const found = check(form)
        setErrors(found)
        if (Object.keys(found).length) return
        setBusy(true)
        try {
            await api.register({ ...form, username: form.username.trim().toLowerCase(), email: form.email.trim().toLowerCase() })
            navigate("/login", { state: { username: form.username.trim().toLowerCase() } })
        } catch (error) {
            setErrors({ form: error.status === 409 ? "That username or email is already taken." : error.message })
            setBusy(false)
        }
    }

    return (
        <main className="page">
            <Logo />
            <div className="columns">
                <form className="tile auth-form tint-white major" onSubmit={submit} noValidate>
                    <h1>Create your channel</h1>
                    <div className="form-pair">
                        <Field label="Full name" autoComplete="name" {...text("fullname")} />
                        <Field label="Username" autoComplete="username" autoCapitalize="none" {...text("username")} />
                        <Field label="Email" type="email" autoComplete="email" {...text("email")} />
                        <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...text("password")} />
                        <ImagePicker label="Profile picture" note="Required" preview={avatarUrl} error={errors.avatar} onPick={(file) => set("avatar", file)} />
                        <ImagePicker label="Cover image" note="Optional" cover preview={coverUrl} onPick={(file) => set("coverImage", file)} />
                    </div>
                    {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
                    <div className="row between">
                        <Button kind="primary" type="submit" big busy={busy}>{busy ? "Creating your channel" : "Create channel"}</Button>
                        <p>Already have one? <Link to="/login">Log in</Link></p>
                    </div>
                </form>
                <section className="tile tint-mint" aria-label="Preview of your channel">
                    <h2>This is how people will see you</h2>
                    <div className="preview-channel">
                        {coverUrl ? <img className="cover" src={coverUrl} alt="" /> : <div className="cover" />}
                        <div className="body">
                            <Avatar user={{ fullname: form.fullname, avatar: { url: avatarUrl } }} size={88} ring={6} />
                            <span className="tile-heading">{form.fullname.trim() || "Your name"}</span>
                            <span className="hint">@{form.username.trim().toLowerCase() || "username"}</span>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    )
}
