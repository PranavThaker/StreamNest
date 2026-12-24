import { Button } from "./Button"
import Icon from "./Icon"

export function EmptyState({ tint = "white", icon, title, children, action }) {
    return (
        <section className={`tile empty tint-${tint}`}>
            <Icon name={icon} size={44} />
            <h2>{title}</h2>
            <p>{children}</p>
            {action}
        </section>
    )
}

export function ErrorState({ error, onRetry }) {
    if (error.status === 404 || error.status === 400) {
        return (
            <EmptyState tint="mint" icon="search" title="We can't find that" action={<Button to="/">Go home</Button>}>
                It was deleted, made private, or the link has a typo.
            </EmptyState>
        )
    }
    const offline = error.status === 0
    return (
        <EmptyState tint="tomato" icon="x" title={offline ? "We can't reach the server" : "Something broke"}
            action={onRetry && <Button onClick={() => onRetry()}>Try again</Button>}>
            {offline ? "Your connection may be down, or the backend isn't running." : error.message}
        </EmptyState>
    )
}

export function PageLoading() {
    return <main className="page"><VideosLoading /></main>
}

export function VideosLoading({ count = 4 }) {
    return (
        <div className="grid" role="status" aria-label="Loading">
            {Array.from({ length: count }, (_, i) => (
                <div className="tile tile-video tint-white" key={i}>
                    <span className="bone bone-image" />
                    <span className="bone" style={{ width: "85%" }} />
                    <span className="bone" style={{ width: "50%" }} />
                </div>
            ))}
        </div>
    )
}

export function RowsLoading({ count = 3 }) {
    return (
        <div className="stack" role="status" aria-label="Loading">
            {Array.from({ length: count }, (_, i) => <span className="bone bone-row" key={i} />)}
        </div>
    )
}
