import { useRouteError } from "react-router"
import { Button } from "../components/Button"
import { EmptyState } from "../components/States"
import { useTitle } from "../hooks"

export function NotFound() {
    useTitle("Page not found")
    return (
        <EmptyState tint="mint" icon="search" title="There's nothing here" action={<Button to="/">Go home</Button>}>
            The page was moved, or the link has a typo.
        </EmptyState>
    )
}

// Shown when a page crashes, so people never see a blank screen.
export function Crash() {
    console.error(useRouteError())
    return (
        <main className="page narrow-page">
            <EmptyState tint="tomato" icon="x" title="This page broke" action={<Button onClick={() => location.assign("/")}>Go home</Button>}>
                That one is on us. Going home usually fixes it.
            </EmptyState>
        </main>
    )
}
