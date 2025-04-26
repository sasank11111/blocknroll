import { createConfig, configureChains } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { publicProvider } from 'wagmi/providers/public'
import { InjectedConnector } from 'wagmi/connectors/injected'

// Project IDs with fallbacks for development
const projectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'development'
const infuraId = import.meta.env.VITE_INFURA_ID || 'development'

export const metadata = {
  name: "Block 'n' Roll",
  description: 'Secure identity verification on the blockchain',
  url: 'https://blocknroll.com',
  icons: ['https://avatars.githubusercontent.com/u/37784886']
}

// Configure chains & providers
const { chains, publicClient } = configureChains(
  [sepolia],
  [publicProvider()]
)

// Set up connectors
const connectors = [
  new InjectedConnector({
    options: {
      shimDisconnect: true,
    },
  })
]

// Create wagmi config with basic optimizations
export const config = createConfig({
  autoConnect: true, // Set back to true to ensure wallet connection works
  connectors,
  publicClient,
})