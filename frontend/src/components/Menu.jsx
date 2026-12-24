import { useEffect, useRef } from "react"
import { useLocation } from "react-router"

// A <details> that also closes on Escape, on a click outside and after moving to another page.
export default function Menu({ label, trigger, triggerClass = "", panelClass = "", onOpen, children }) {
    const ref = useRef(null)
    const { key } = useLocation()

    useEffect(() => { ref.current.open = false }, [key])

    useEffect(() => {
        const click = (e) => { if (!ref.current.contains(e.target)) ref.current.open = false }
        document.addEventListener("pointerdown", click)
        return () => document.removeEventListener("pointerdown", click)
    }, [])

    const escape = (e) => {
        if (e.key !== "Escape" || !ref.current.open) return
        ref.current.open = false
        ref.current.querySelector("summary").focus()
    }

    return (
        <details className="menu" ref={ref} onKeyDown={escape} onToggle={(e) => e.currentTarget.open && onOpen?.()}>
            <summary className={triggerClass} aria-label={label}>{trigger}</summary>
            <div className={`menu-panel ${panelClass}`}>{children}</div>
        </details>
    )
}
