import { useEffect, useId, useRef, useState } from "react"
import { Button } from "./Button"
import { useToast } from "./Toast"

// Uses the browser's own <dialog>, which keeps focus inside and closes on Escape.
export default function ConfirmDialog({ title, text, action, onConfirm, onClose }) {
    const ref = useRef(null)
    const titleId = useId()
    const [busy, setBusy] = useState(false)
    const toast = useToast()

    useEffect(() => { ref.current.showModal() }, [])

    const confirm = async () => {
        setBusy(true)
        try {
            await onConfirm()
            onClose()
        } catch (error) {
            toast.error(error)
            setBusy(false)
        }
    }

    return (
        <dialog ref={ref} className="dialog" role="alertdialog" aria-labelledby={titleId}
            onCancel={(e) => { e.preventDefault(); if (!busy) onClose() }}>
            <h2 id={titleId}>{title}</h2>
            <p>{text}</p>
            <div className="row">
                <Button kind="danger" busy={busy} onClick={confirm}>{action}</Button>
                <Button kind="soft" disabled={busy} onClick={onClose} autoFocus>Keep it</Button>
            </div>
        </dialog>
    )
}
