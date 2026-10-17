import { useEffect } from 'react'

export function StaticRedirect({ to }: { to: string }) {
    useEffect(() => {
        window.location.replace(to)
    }, [to])
    return null
}