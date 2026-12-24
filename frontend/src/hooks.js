import { useCallback, useEffect, useRef, useState } from "react"

export function useTitle(title) {
    useEffect(() => {
        document.title = title ? `${title} | StreamNest` : "StreamNest"
    }, [title])
}

// Runs `load` when the page opens and again when `deps` change.
// Answers that arrive after a newer request are ignored.
export function useLoad(load, deps = []) {
    const [state, setState] = useState({ data: null, error: null, loading: true })
    const latest = useRef(0)

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const run = useCallback(async ({ quiet = false } = {}) => {
        const id = ++latest.current
        if (!quiet) setState({ data: null, error: null, loading: true })
        try {
            const data = await load()
            if (id === latest.current) setState({ data, error: null, loading: false })
        } catch (error) {
            if (id !== latest.current) return
            if (quiet) throw error
            setState({ data: null, error, loading: false })
        }
    }, deps)

    useEffect(() => {
        run()
        return () => { latest.current++ }
    }, [run])

    const setData = useCallback((change) => {
        setState((s) => ({ ...s, data: typeof change === "function" ? change(s.data) : change }))
    }, [])

    return { ...state, reload: run, setData }
}

export function useMedia(query) {
    const [matches, setMatches] = useState(() => matchMedia(query).matches)
    useEffect(() => {
        const media = matchMedia(query)
        const update = () => setMatches(media.matches)
        update()
        media.addEventListener("change", update)
        return () => media.removeEventListener("change", update)
    }, [query])
    return matches
}

// A temporary URL for showing a picked file before it is uploaded.
export function usePreview(file) {
    const [url, setUrl] = useState(null)
    useEffect(() => {
        if (!file) return setUrl(null)
        const next = URL.createObjectURL(file)
        setUrl(next)
        return () => URL.revokeObjectURL(next)
    }, [file])
    return url
}
