export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook('error', (error, { event }) => {
        console.error(JSON.stringify({
            severity: 'ERROR',
            message: error.message,
            stack: error.stack,
            url: event?.node?.req?.url
        }))
    })
})
