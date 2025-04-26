import { Link } from 'react-router-dom';
import Features from './Features';
import HowItWorks from './HowItWorks';

export default function Home() {
  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative bg-quantum-white dark:bg-black-hole">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-black-hole dark:text-quantum-white">
              Secure Document Verification
            </h1>
            <p className="mt-6 text-xl text-deep-space dark:text-photon-gray max-w-3xl mx-auto">
              Verify your documents securely on the blockchain. Fast, reliable, and tamper-proof verification for all your important documents.
            </p>
            <div className="mt-10 flex justify-center space-x-4">
              <Link
                to="/signup"
                className="px-6 py-3 rounded-lg bg-crypto-emerald text-white font-medium hover:bg-crypto-emerald/90 transition-colors"
              >
                Get Started
              </Link>
              <Link
                to="/learn-more"
                className="px-6 py-3 rounded-lg border border-deep-space text-deep-space font-medium hover:bg-deep-space hover:text-white transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features">
        <Features />
      </section>

      {/* How It Works Section */}
      <section id="how-it-works">
        <HowItWorks />
      </section>
    </div>
  );
} 