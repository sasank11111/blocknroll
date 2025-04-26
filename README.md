# Block 'n' Roll

A secure, decentralized, and user-controlled identity verification platform leveraging blockchain technology for privacy, security, and trust. Block 'n' Roll enables secure document verification through blockchain, allowing uploaders to create document hashes stored in wallets and verifiers to authenticate the identity of uploaders.

![Block 'n' Roll](https://via.placeholder.com/800x400?text=Block+%27n%27+Roll)

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Smart Contracts](#smart-contracts)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
- [Usage](#usage)
  - [User Roles](#user-roles)
  - [Document Verification Process](#document-verification-process)
- [Development](#development)
  - [Available Scripts](#available-scripts)
  - [Project Structure](#project-structure)
- [Deployment](#deployment)
  - [Building for Production](#building-for-production)
  - [Docker Deployment](#docker-deployment)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Features
- **Secure Identity Verification**: Blockchain-based verification ensures tamper-proof document validation
- **Role-Based Access Control**: Separate interfaces for document uploaders and verifiers
- **Document Management**: Upload, track, and manage documents securely
- **Blockchain Integration**: Ethereum smart contract integration for document verification
- **Wallet Connection**: Connect your Ethereum wallet for secure transactions
- **Responsive Design**: Modern UI with dark/light mode support

### For Uploaders
- Upload documents securely to the blockchain
- Track verification status of documents
- Manage document history and expiration
- Request verification from authorized verifiers

### For Verifiers
- Verify the authenticity of uploaded documents
- Validate uploader identities
- View verification history and audit trail
- Manage verification requests

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom theme configuration
- **State Management**: React Context API
- **Routing**: React Router v6
- **UI Components**: Custom components with Lucide React icons

### Backend & Authentication
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore

### Blockchain Integration
- **Network**: Ethereum (Sepolia Testnet)
- **Smart Contracts**: Solidity 0.8.20
- **Web3 Integration**: Wagmi, Viem, Ethers.js
- **Wallet Connection**: Injected connector (MetaMask, etc.)

## Project Architecture

Block 'n' Roll follows a modern React application architecture with blockchain integration:

1. **Frontend Layer**: React components and pages for user interface
2. **Authentication Layer**: Firebase authentication with role-based access control
3. **State Management**: Context API for global state management
4. **Blockchain Layer**: Smart contract integration for document verification
5. **Storage Layer**: Secure document hash storage on the blockchain

## Smart Contracts

The project includes several smart contracts for identity and document verification:

### DocumentVerification.sol
Handles the storage and verification of document hashes on the blockchain.

Key functions:
- `storeDocumentHash(string _documentHash, string _documentType)`: Store a new document hash
- `verifyDocument(string _documentHash)`: Verify a document's authenticity

### IdentityVerification.sol
Manages user identity verification with role-based permissions.

Key functions:
- `uploadDocument(string _documentHash, string _documentType)`: Upload a document for verification
- `verifyIdentity(address _user)`: Verify a user's identity
- `addVerifier(address _verifier)`: Add a new authorized verifier

## Getting Started

### Prerequisites

- Node.js (v18.17.0 or later)
- npm or yarn
- MetaMask or another Ethereum wallet browser extension
- Sepolia testnet ETH for contract interactions

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/block-n-roll.git
   cd block-n-roll
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up environment variables (see [Environment Variables](#environment-variables))

4. Start the development server
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

# Blockchain Configuration
VITE_WALLET_CONNECT_PROJECT_ID=your_wallet_connect_project_id
VITE_INFURA_ID=your_infura_id
VITE_NETWORK=sepolia
VITE_CONTRACT_ADDRESS=your_contract_address
```

## Usage

### User Roles

Block 'n' Roll has two primary user roles:

1. **Uploaders**: Users who upload documents for verification
   - Can upload document hashes to the blockchain
   - Can track verification status
   - Can manage their document history

2. **Verifiers**: Users who verify document authenticity
   - Can verify uploaded documents
   - Can validate uploader identities
   - Can manage verification requests

### Document Verification Process

1. **Upload**: Uploaders securely upload their documents, which are hashed and stored on the blockchain
2. **Verification**: Verifiers review and verify the authenticity of uploaded documents
3. **Confirmation**: Once verified, the document status is updated on the blockchain with a verification timestamp

## Development

### Available Scripts

- `npm run dev`: Start the development server
- `npm run build`: Build the application for production
- `npm run lint`: Run ESLint to check for code issues
- `npm run preview`: Preview the production build locally

### Project Structure

```
src/
├── components/     # UI components
├── contexts/       # React context providers
├── config/         # Configuration files
├── contracts/      # Smart contract ABIs and utilities
├── App.tsx         # Main application component
├── main.tsx        # Application entry point
└── index.css       # Global styles
```

## Deployment

### Building for Production

To build the application for production:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

### Docker Deployment

The project includes Docker configuration for containerized deployment:

```bash
# Build the Docker image
docker build -t block-n-roll .

# Run the container
docker run -p 3000:3000 block-n-roll
```

Alternatively, use Docker Compose:

```bash
docker-compose up
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

ISC
"# blocknroll" 
