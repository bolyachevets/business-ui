export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook('error', (error, { event }) => {
        console.error('🔥 SSR ERROR', {
            url: event?.node?.req?.url,
            message: error.message,
            stack: error.stack
        })
    })
})
