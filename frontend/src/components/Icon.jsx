const PATHS = {
    search: "M9 3.5 A6 6 0 1 0 9 15.5 A6 6 0 1 0 9 3.5 M13.5 14 L18 18.5",
    heart: "M11 18.5 C4.5 14 2.8 11 2.8 8.2 A4.1 4.1 0 0 1 11 6.6 A4.1 4.1 0 0 1 19.2 8.2 C19.2 11 17.5 14 11 18.5Z",
    plus: "M11 3.5 V18.5 M3.5 11 H18.5",
    check: "M4 11.5 L9 16.5 L18.5 6",
    up: "M11 18.5 V4 M4.5 10 L11 3.8 L17.5 10",
    pencil: "M4 18 L5 13.5 L14.5 4 L18 7.5 L8.5 17Z",
    trash: "M4 6 H18 M8.5 6 V3.5 H13.5 V6 M6 6 L7 18.5 H15 L16 6",
    home: "M3.5 10 L11 3.5 L18.5 10 V18.5 H13.5 V13 H8.5 V18.5 H3.5Z",
    people: "M8 10.5 A3.3 3.3 0 1 0 8 3.9 A3.3 3.3 0 1 0 8 10.5 M2 18 C2 11.8 14 11.8 14 18 M15 4.4 A3.2 3.2 0 0 1 15 10.2 M16.5 12.8 C19 13.6 20 15.6 20 18",
    person: "M11 10.5 A3.6 3.6 0 1 0 11 3.3 A3.6 3.6 0 1 0 11 10.5 M3.8 18.8 C3.8 11.6 18.2 11.6 18.2 18.8",
    list: "M3.5 5.5 H18.5 M3.5 11 H11 M3.5 16.5 H11 M14.5 11 V18 L19 14.5Z",
    clock: "M11 3 A8 8 0 1 0 11 19 A8 8 0 1 0 11 3 M11 6.5 V11 L14.5 13.5",
    full: "M4 8 V4 H8 M14 4 H18 V8 M18 14 V18 H14 M8 18 H4 V14",
    sound: "M3.5 8.5 V13.5 H7 L12 17.5 V4.5 L7 8.5Z M15 8 C16.8 9.6 16.8 12.4 15 14",
    muted: "M3.5 8.5 V13.5 H7 L12 17.5 V4.5 L7 8.5Z M15 8.5 L19.5 13.5 M19.5 8.5 L15 13.5",
    x: "M5 5 L17 17 M17 5 L5 17",
    image: "M3.5 4.5 H18.5 V17.5 H3.5Z M4 15 L9 10 L12.5 13.5 L15 11.5 L18 14.5 M14 8 H14.1",
}

export default function Icon({ name, size = 22, filled = false }) {
    return (
        <svg className="icon" width={size} height={size} viewBox="0 0 22 22" fill={filled ? "currentColor" : "none"}
            stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={PATHS[name]} />
        </svg>
    )
}
