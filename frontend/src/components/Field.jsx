import { useId } from "react"

export default function Field({ label, hint, error, rows, ...input }) {
    const id = useId()
    const note = error || hint
    const props = { id, "aria-invalid": error ? true : undefined, "aria-describedby": note ? `${id}-note` : undefined, ...input }
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
            {note && <span id={`${id}-note`} className={error ? "field-error" : "field-hint"}>{note}</span>}
        </div>
    )
}

export function Switch({ label, on, onChange, busy }) {
    return (
        <label className="switch">
            <input type="checkbox" role="switch" aria-label={label} checked={on} disabled={busy} onChange={onChange} />
            <span>{on ? "Public" : "Private"}</span>
        </label>
    )
}
