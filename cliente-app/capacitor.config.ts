import type { CapacitorConfig } from '@capacitor/cli'

// Capacitor empaqueta la carpeta "dist" (resultado de npm run build) dentro de una app
// nativa de Android e iOS. Es el mismo codigo que se despliega como web.
const config: CapacitorConfig = {
  appId: 'cl.foodplease.cliente',
  appName: 'FoodPlease',
  webDir: 'dist',
}

export default config
