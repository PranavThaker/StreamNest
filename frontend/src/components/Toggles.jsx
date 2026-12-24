import { useState } from "react"
import { api } from "../api"
import { count } from "../format"
import { Button } from "./Button"
import { useToast } from "./Toast"

// Shows the change at once and puts it back if the server says no.
// The API flips the value on every call, so a second click has to wait for the first.
function useToggle(initial, action) {
    const [on, setOn] = useState(initial)
    const [busy, setBusy] = useState(false)
    const toast = useToast()

    const toggle = async () => {
        if (busy) return
        setBusy(true)
        setOn(!on)
        try {
            await action(!on)
        } catch (error) {
            setOn(on)
            toast.error(error)
        } finally {
            setBusy(false)
        }
    }
    return [on, toggle]
}

export function LikeButton({ liked, likes = 0, onToggle, kind = "soft", small }) {
    const [on, toggle] = useToggle(liked, onToggle)
    // Everyone else's likes, plus yours as it is right now.
    const total = Math.max(0, likes - (liked ? 1 : 0)) + (on ? 1 : 0)
    return (
        <Button kind={on ? "ink" : kind} icon="heart" iconFilled={on} className={small ? "btn-small" : ""} aria-pressed={on} onClick={toggle}>
            {on ? "Liked" : "Like"}{total > 0 && ` ${count(total)}`}
        </Button>
    )
}

export function SubscribeButton({ channel, big, onChange }) {
    const [on, toggle] = useToggle(channel.isSubscribed, async (next) => {
        await api.toggleSubscription(channel._id)
        onChange?.(next)
    })
    return <Button kind={on ? "white" : "ink"} big={big} aria-pressed={on} onClick={toggle}>{on ? "Subscribed" : "Subscribe"}</Button>
}
