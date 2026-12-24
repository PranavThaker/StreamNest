import { useState } from "react"

export default function Avatar({ user, size = 44, ring = 0 }) {
    const url = user?.avatar?.url
    const [broken, setBroken] = useState(null)
    const style = { width: size, height: size, fontSize: size * 0.42, boxShadow: ring ? `0 0 0 ${ring}px #fff` : undefined }

    if (!url || broken === url) {
        const letter = (user?.fullname || user?.username || "?")[0].toUpperCase()
        return <span className="avatar avatar-letter" style={style} aria-hidden="true">{letter}</span>
    }
    return <img className="avatar" src={url} alt="" style={style} onError={() => setBroken(url)} />
}
