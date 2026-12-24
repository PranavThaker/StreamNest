import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react"
import Icon from "./Icon"

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
    const [items, setItems] = useState([])
    const next = useRef(0)

    const add = useCallback((text, bad) => {
        const id = ++next.current
        setItems((all) => [...all.slice(-2), { id, text, bad }])
        setTimeout(() => setItems((all) => all.filter((item) => item.id !== id)), 4500)
    }, [])

    const value = useMemo(() => ({
        show: (text) => add(text, false),
        // An expired session already sends people to the login page, so it needs no message.
        error: (error) => { if (error.status !== 401) add(error.message || "Something went wrong", true) },
    }), [add])

    return (
        <ToastContext value={value}>
            {children}
            <div className="toasts" role="status">
                {items.map((item) => (
                    <div className="toast" key={item.id}>
                        <span className={`toast-mark ${item.bad ? "tint-pink" : "tint-mint"}`}><Icon name={item.bad ? "x" : "check"} size={20} /></span>
                        {item.text}
                    </div>
                ))}
            </div>
        </ToastContext>
    )
}
