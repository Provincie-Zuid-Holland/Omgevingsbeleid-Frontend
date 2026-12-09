/**
 * Runtime configuration, written per environment into `config.js` at deploy
 * time (see the pipeline). This lets one build run on every environment.
 * Locally `config.js` is empty and the values fall back to the Vite env vars.
 */
export type Environment = 'dev' | 'test' | 'acc' | 'main'

interface AppConfig {
    environment?: Environment
    apiUrl?: string
    geoserverUrl?: string
}

declare global {
    interface Window {
        __APP_CONFIG__?: AppConfig
    }
}

const runtime: AppConfig = window.__APP_CONFIG__ ?? {}

const fallbackApiUrl = (environment?: Environment): string | undefined => {
    switch (environment) {
        case 'dev':
            return import.meta.env.VITE_API_URL_DEV
        case 'test':
            return import.meta.env.VITE_API_URL_TEST
        case 'acc':
            return import.meta.env.VITE_API_URL_ACC
        case 'main':
            return import.meta.env.VITE_API_URL_PROD
        default:
            return undefined
    }
}

const environment =
    runtime.environment ?? (import.meta.env.VITE_API_ENV as Environment)

export const appConfig = {
    environment,
    apiUrl: runtime.apiUrl ?? fallbackApiUrl(environment) ?? '',
    geoserverUrl:
        runtime.geoserverUrl ?? import.meta.env.VITE_GEOSERVER_API_URL,
}
