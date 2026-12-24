import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' : 어느 주소(하위 폴더 포함)에 올려도 동작하도록 상대 경로로 빌드
export default defineConfig({
  plugins: [react()],
  base: './',
  // 짧은 소리 파일(3~10KB)을 앱 파일 하나에 담는다. 누를 때마다 내려받지 않아 바로 소리가 난다.
  build: { assetsInlineLimit: 30000 },
})
