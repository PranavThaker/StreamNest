const number = new Intl.NumberFormat("en")
export const count = (n = 0) => number.format(n)
export const plural = (n = 0, word) => `${count(n)} ${word}${n === 1 ? "" : "s"}`

// 1458 -> "24:18", 3729 -> "1:02:09"
export function duration(seconds) {
    const total = Math.max(0, Math.round(seconds || 0))
    const h = Math.floor(total / 3600)
    const m = Math.floor((total % 3600) / 60)
    const s = String(total % 60).padStart(2, "0")
    return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
const UNITS = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]]

export function timeAgo(date) {
    const seconds = (new Date(date) - Date.now()) / 1000
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return relative.format(Math.trunc(seconds / size), unit)
    }
    return "just now"
}

// Each channel keeps the same tile colour everywhere.
const TINTS = ["pink", "butter", "sky", "mint", "peach", "lilac"]
export const tintAt = (index) => TINTS[index % TINTS.length]
export function tintFor(id = "") {
    let sum = 0
    for (const char of String(id)) sum = (sum * 31 + char.charCodeAt(0)) >>> 0
    return tintAt(sum)
}

// Lists that only carry video ids (or an owner id) are filled in from the full video list.
// Videos that are private or deleted aren't in that list, so they drop out here.
export const pickVideos = (ids, videos) => {
    const byId = new Map(videos.map((video) => [video._id, video]))
    return ids.map((id) => byId.get(id)).filter(Boolean)
}
