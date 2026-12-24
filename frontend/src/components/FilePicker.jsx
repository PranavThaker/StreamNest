import { useState } from "react"
import Icon from "./Icon"
import { useToast } from "./Toast"

export const MAX_BYTES = 100 * 1024 * 1024 // the same limit as the backend

// Checks the type here too, because a dropped file skips the input's `accept` list.
function useFileInput(kind, onPick) {
    const toast = useToast()
    return {
        type: "file",
        accept: `${kind}/*`,
        onChange: (e) => {
            const file = e.target.files[0]
            e.target.value = "" // so picking the same file again still counts
            if (!file) return
            if (!file.type.startsWith(`${kind}/`)) return toast.error(new Error(kind === "video" ? "That isn't a video file." : "That isn't an image."))
            if (file.size > MAX_BYTES) return toast.error(new Error("That file is over 100 MB."))
            onPick(file)
        },
    }
}

export function DropZone({ kind, icon, title, hint, name, onPick }) {
    const [over, setOver] = useState(false)
    const input = useFileInput(kind, onPick)
    return (
        <label className={`picker drop ${over ? "drop-over" : ""}`}
            onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)}>
            <Icon name={name ? "check" : icon} size={52} />
            <strong>{name ?? title}</strong>
            <span>{name ? "Choose a different file" : hint}</span>
            <input {...input} />
        </label>
    )
}

export function ImagePicker({ label, note, cover, preview, error, onPick }) {
    const input = useFileInput("image", onPick)
    return (
        <label className="picker pick-image">
            {preview
                ? <img src={preview} alt="" className={cover ? "cover-thumb" : ""} />
                : <span className="pick-blank"><Icon name="image" /></span>}
            <span>
                <strong>{label}</strong>
                <span className={error ? "field-error" : "hint"}>{error ?? (preview ? "Change image" : note)}</span>
            </span>
            <input {...input} />
        </label>
    )
}

export function PickButton({ kind = "soft", disabled, onPick, children }) {
    const input = useFileInput("image", onPick)
    return <label className={`btn btn-${kind} picker`} aria-disabled={disabled}><Icon name="image" />{children}<input {...input} disabled={disabled} /></label>
}
