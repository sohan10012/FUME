import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      'process.env.GEMINI_KEY': JSON.stringify(env.GEMINI_KEY || ''),
      'process.env.GEMINI_KEY2': JSON.stringify(env.GEMINI_KEY2 || ''),
      'process.env.GEMINI_KEY3': JSON.stringify(env.GEMINI_KEY3 || '')
    }
  };
});
