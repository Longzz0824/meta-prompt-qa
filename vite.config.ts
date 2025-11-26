import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      clearScreen: false, // 不清屏，与 concurrently 配合更好
      logLevel: 'info', // 只显示重要信息
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY || env.API_KEY),
        'process.env.BASE_URL': JSON.stringify(env.BASE_URL || 'https://api.poe.com/v1'),
        'process.env.MODEL_NAME': JSON.stringify(env.MODEL_NAME || 'gemini-3-pro'),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
