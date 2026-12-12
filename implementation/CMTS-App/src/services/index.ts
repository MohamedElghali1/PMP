import { createDemoServices } from './demo'
import { createLocalServices } from './local'

export const demoEnabled = import.meta.env.VITE_APP_MODE === 'demo'
export const services = demoEnabled ? createDemoServices() : createLocalServices()
