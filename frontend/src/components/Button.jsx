import { Link } from "react-router"
import Icon from "./Icon"

// kind: primary (upload and publish), ink, white, soft, danger or clear
export function Button({ kind = "ink", to, icon, iconFilled, big, busy, className = "", children, ...rest }) {
    const classes = `btn btn-${kind} ${big ? "btn-big" : ""} ${className}`
    const content = <>{icon && <Icon name={icon} size={20} filled={iconFilled} />}{children}</>
    if (to) return <Link className={classes} to={to} {...rest}>{content}</Link>
    return <button type="button" className={classes} disabled={busy} aria-busy={busy || undefined} {...rest}>{content}</button>
}

// Icon only, so it needs a label for screen readers.
export function RoundButton({ label, icon, to, className = "", ...rest }) {
    const props = { className: `round ${className}`, "aria-label": label, title: label, ...rest }
    if (to) return <Link to={to} {...props}><Icon name={icon} /></Link>
    return <button type="button" {...props}><Icon name={icon} /></button>
}
