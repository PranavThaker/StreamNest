import { useEffect, useRef, useState } from "react"
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useSearchParams } from "react-router"
import { useAuth } from "../auth"
import Avatar from "./Avatar"
import { Button, RoundButton } from "./Button"
import Icon from "./Icon"
import Menu from "./Menu"
import { useToast } from "./Toast"

export const Logo = () => <Link className="logo" to="/">StreamNest</Link>

const NAV = [["/", "Home"], ["/subscriptions", "Subscriptions"], ["/playlists", "Playlists"], ["/liked", "Liked"], ["/history", "History"]]

function SearchBox({ open }) {
    const [params] = useSearchParams()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const query = pathname === "/" ? params.get("q") ?? "" : ""
    const [text, setText] = useState(query)
    const input = useRef(null)

    useEffect(() => { setText(query) }, [query])
    useEffect(() => { if (open) input.current.focus() }, [open])

    const submit = (e) => {
        e.preventDefault()
        const q = text.trim()
        navigate(q ? `/?q=${encodeURIComponent(q)}` : "/")
    }

    return (
        <form className={`search ${open ? "search-open" : ""}`} role="search" onSubmit={submit}>
            <Icon name="search" size={20} />
            <input ref={input} type="search" aria-label="Search videos" placeholder="Search videos"
                value={text} onChange={(e) => setText(e.target.value)} />
        </form>
    )
}

export default function Layout() {
    const { user, logout } = useAuth()
    const toast = useToast()
    const { pathname } = useLocation()
    const [searching, setSearching] = useState(false)
    const myChannel = `/channel/${encodeURIComponent(user.username)}`

    const inLibrary = /^\/(library|playlists?|liked|history)(\/|$)/.test(pathname)
    const inYou = pathname === myChannel || /^\/(dashboard|settings|edit)/.test(pathname)
    const tab = (to, icon, label, on) => (
        <Link className={`bar-link ${label === "Upload" ? "bar-upload" : ""}`} to={to} aria-current={on ? "page" : undefined}>
            <Icon name={icon} size={20} />{label}
        </Link>
    )

    return (
        <div className="page">
            <ScrollRestoration />
            <a className="skip" href="#main">Skip to the page</a>
            <header className="header">
                <Logo />
                <nav className="nav wide" aria-label="Main">
                    {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>)}
                </nav>
                <SearchBox open={searching} />
                <Button className="wide" kind={pathname === "/upload" ? "lilac" : "primary"} to="/upload" big>Upload</Button>
                <RoundButton className="narrow round-white search-toggle" label="Search" icon={searching ? "x" : "search"}
                    aria-expanded={searching} onClick={() => setSearching(!searching)} />
                <Menu label="Your menu" trigger={<Avatar user={user} size={56} />} triggerClass="avatar-button" panelClass="user-menu">
                    <Link to={myChannel}>My channel</Link>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/settings">Settings</Link>
                    <button type="button" onClick={() => logout().catch(toast.error)}>Log out</button>
                </Menu>
            </header>
            <main id="main" className="stack" tabIndex={-1}><Outlet /></main>
            <nav className="bar narrow" aria-label="Main">
                {tab("/", "home", "Home", pathname === "/")}
                {tab("/subscriptions", "people", "Subs", pathname === "/subscriptions")}
                {tab("/upload", "plus", "Upload", pathname === "/upload")}
                {tab("/library", "list", "Library", inLibrary)}
                {tab(myChannel, "person", "You", inYou)}
            </nav>
        </div>
    )
}
