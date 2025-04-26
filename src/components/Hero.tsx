import { Shield, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Hero() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden bg-quantum-white dark:bg-black-hole">
      <div className="mx-auto max-w-7xl">
        <div className="relative z-10 pb-8 sm:pb-16 md:pb-20 lg:w-full lg:max-w-2xl lg:pb-28 xl:pb-32">
          <main className="mx-auto mt-10 max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
            <div className="sm:text-center lg:text-left">
              <h1 className="text-4xl font-bold tracking-tight text-black-hole dark:text-quantum-white sm:text-5xl md:text-6xl">
                <span className="block bg-primary-gradient bg-clip-text text-transparent">Secure Identity Verification</span>
                <span className="block text-deep-space dark:text-crypto-emerald">Powered by Blockchain</span>
              </h1>
              <p className="mt-3 text-base text-deep-space dark:text-photon-gray sm:mx-auto sm:mt-5 sm:max-w-xl sm:text-lg md:mt-5 md:text-xl lg:mx-0">
                Experience the future of identity verification with our decentralized platform. 
                Upload, verify, and manage documents securely on the blockchain.
              </p>
              <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                <div className="rounded-md shadow">
                  {user ? (
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="flex w-full items-center justify-center rounded-md border border-transparent bg-crypto-emerald px-8 py-3 text-base font-medium text-white hover:bg-crypto-emerald/90 md:py-4 md:px-10 md:text-lg"
                    >
                      Go to Dashboard
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/signup')}
                      className="flex w-full items-center justify-center rounded-md border border-transparent bg-crypto-emerald px-8 py-3 text-base font-medium text-white hover:bg-crypto-emerald/90 md:py-4 md:px-10 md:text-lg"
                    >
                      Get Started
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </button>
                  )}
                </div>
                <div className="mt-3 sm:mt-0 sm:ml-3">
                  <button
                    onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                    className="flex w-full items-center justify-center rounded-md border border-deep-space bg-transparent px-8 py-3 text-base font-medium text-deep-space hover:bg-deep-space hover:text-white md:py-4 md:px-10 md:text-lg"
                  >
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
        <div className="relative h-56 w-full sm:h-72 md:h-96 lg:h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-crypto-emerald/20 to-blockchain-gold/20 dark:from-crypto-emerald/10 dark:to-blockchain-gold/10 rounded-lg" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Shield className="h-64 w-64 text-crypto-emerald/50 dark:text-crypto-emerald/30" />
          </div>
        </div>
      </div>
    </div>
  );
}