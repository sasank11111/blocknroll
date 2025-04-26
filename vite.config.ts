import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { splitVendorChunkPlugin } from 'vite'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [
    react({
      // Add fast refresh options
      fastRefresh: true
    }),
    // Split chunks for better caching
    splitVendorChunkPlugin()
  ],
  server: {
    port: 3000,
    open: true,
    // Enable HMR with optimized settings
    hmr: {
      overlay: true
    },
    // Optimize server performance
    fs: {
      strict: true
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  optimizeDeps: {
    // Pre-bundle these dependencies
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'wagmi',
      'viem',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'react-hot-toast'
    ],
    // Exclude large dependencies that aren't used immediately
    exclude: ['@firebase/analytics', '@firebase/performance'],
    esbuildOptions: {
      target: 'esnext',
      // Optimize bundle size
      minify: true,
      treeShaking: true
    }
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    assetsDir: 'assets',
    // Only generate sourcemaps in development
    sourcemap: mode !== 'production',
    // Optimize build output
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: mode === 'production'
      }
    },
    // Optimize chunk loading
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'blockchain': ['wagmi', 'viem']
        }
      }
    },
    // Improve build performance
    chunkSizeWarningLimit: 1000,
    emptyOutDir: true,
    // Generate a manifest for asset management
    manifest: true
  }
}))