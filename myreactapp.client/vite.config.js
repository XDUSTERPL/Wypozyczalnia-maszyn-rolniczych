import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            // Wszystkie wywołania zaczynające się od /api
            // będą przekierowane do Twojego backendu ASP.NET Core
            '/api': {
                target: 'https://localhost:7118', // 🔹 tutaj wpisz adres swojego backendu
                changeOrigin: true,
                secure: false,
            },
        },
    },
})

