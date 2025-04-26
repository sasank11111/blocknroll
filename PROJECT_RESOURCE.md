# Block 'n' Roll - Project Resource Document

## Project Overview
Block 'n' Roll is a decentralized identity verification platform leveraging blockchain technology. The platform enables secure document verification and management through a user-friendly interface.

## Current Implementation Status

### 1. Core Architecture
- **Frontend Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom theme configuration
- **State Management**: React Context API
- **Routing**: React Router v6
- **Blockchain Integration**: Wagmi v1.x for Ethereum interactions

### 2. Authentication System
- **Firebase Integration**:
  - Email/Password authentication
  - Role-based access control (Uploader/Verifier)
  - Session management
- **Components**:
  - `AuthForm.tsx`: Unified login/signup form
  - `AuthContext.tsx`: Authentication state management
  - `Login.tsx` & `SignUp.tsx`: Route-specific components

### 3. User Interface Components
- **Header Component**:
  - Responsive navigation
  - Theme toggle (light/dark mode)
  - Wallet connection integration
  - Role-based navigation links
- **Theme System**:
  - Custom color palette
  - Dark mode support
  - CSS variables for consistent theming

### 4. Blockchain Integration
- **Wagmi Configuration**:
  - Sepolia testnet support
  - Injected wallet connector
  - Public provider setup
- **Smart Contract Integration**:
  - Document verification contract
  - Role management contract

### 5. Styling System
- **Custom Color Palette**:
  - Primary colors: `quantum-white`, `black-hole`
  - Accent colors: `crypto-emerald`, `blockchain-gold`
  - Text colors: `deep-space`, `photon-gray`
- **Tailwind Configuration**:
  - Custom theme extensions
  - Dark mode support
  - Responsive design utilities

### 6. Project Structure
```
src/
├── components/
│   ├── AuthForm.tsx
│   ├── Header.tsx
│   ├── Login.tsx
│   └── SignUp.tsx
├── contexts/
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
├── config/
│   └── wagmi.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Current Features
1. **Authentication**:
   - User registration with role selection
   - Secure login system
   - Session persistence
   - Role-based access control

2. **User Interface**:
   - Responsive design
   - Dark/light theme support
   - Modern, clean aesthetic
   - Intuitive navigation

3. **Blockchain Integration**:
   - Wallet connection
   - Smart contract interaction setup
   - Testnet support

## Pending Features
1. **Document Management**:
   - Document upload system
   - Verification workflow
   - Document status tracking

2. **Smart Contract Features**:
   - Document verification logic
   - Role management system
   - Transaction history

3. **User Dashboard**:
   - Document overview
   - Verification status
   - Transaction history

## Technical Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "firebase": "^10.7.0",
    "wagmi": "^1.4.7",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.12"
  }
}
```

## Development Setup
1. Clone the repository
2. Install dependencies: `npm install`
3. Configure environment variables
4. Start development server: `npm run dev`

## Environment Variables
Required environment variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Known Issues
1. TypeScript module resolution errors
2. Wagmi connector version compatibility
3. Theme context initialization

## Next Steps
1. Implement document upload functionality
2. Complete smart contract integration
3. Develop user dashboard
4. Add transaction history tracking
5. Implement document verification workflow

## Resources
- [React Documentation](https://react.dev/)
- [Wagmi Documentation](https://wagmi.sh/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Firebase Documentation](https://firebase.google.com/docs) 