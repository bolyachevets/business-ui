// SSR-safe polyfill for sessionStorage and localStorage
// Defined as a Nitro plugin to run at server startup, ensuring globals are available immediately

class ServerStorage implements Storage {
    private data: Map<string, string> = new Map()

    get length(): number {
        return this.data.size
    }

    clear(): void {
        this.data.clear()
    }

    getItem(key: string): string | null {
        return this.data.get(key) ?? null
    }

    key(index: number): string | null {
        const keys = Array.from(this.data.keys())
        return keys[index] ?? null
    }

    removeItem(key: string): void {
        this.data.delete(key)
    }

    setItem(key: string, value: string): void {
        this.data.set(key, value)
    }

    [key: string]: any
}

export default defineNitroPlugin(() => {
    // Only polyfill if not already defined
    if (!globalThis.sessionStorage) {
        const mockSession = new ServerStorage()
        // Define property to handle the "not defined" ReferenceError
        Object.defineProperty(globalThis, 'sessionStorage', {
            value: mockSession,
            writable: true
        })
        console.log('[Polyfill] sessionStorage initialized')
    }

    if (!globalThis.localStorage) {
        const mockLocal = new ServerStorage()
        Object.defineProperty(globalThis, 'localStorage', {
            value: mockLocal,
            writable: true
        })
        console.log('[Polyfill] localStorage initialized')
    }
})
