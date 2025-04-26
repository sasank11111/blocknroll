import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function LearnMore() {
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.pushState(null, '', `#${id}`);
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-quantum-white dark:bg-black-hole">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-crypto-emerald hover:text-crypto-emerald/80 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-4">
              Features
            </h2>
            <p className="text-deep-space dark:text-photon-gray mb-4">
              Discover the powerful features of our blockchain-based identity verification platform.
            </p>
            <button
              onClick={() => scrollToSection('features')}
              className="px-4 py-2 bg-crypto-emerald text-white rounded-md hover:bg-crypto-emerald/90 transition-colors"
            >
              View Features
            </button>
          </div>

          <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-4">
              How It Works
            </h2>
            <p className="text-deep-space dark:text-photon-gray mb-4">
              Learn about our simple three-step process for document verification.
            </p>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="px-4 py-2 bg-crypto-emerald text-white rounded-md hover:bg-crypto-emerald/90 transition-colors"
            >
              View Process
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-4">
            About Block 'n' Roll
          </h2>
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-deep-space dark:text-photon-gray">
              Block 'n' Roll is a decentralized identity verification platform that leverages blockchain technology to provide secure and tamper-proof document verification. Our platform ensures that your personal information remains private while still allowing for seamless verification processes.
            </p>
            <h3 className="text-xl font-semibold text-black-hole dark:text-quantum-white mt-6">
              Key Benefits
            </h3>
            <ul className="list-disc pl-6 text-deep-space dark:text-photon-gray">
              <li>Secure document storage on the blockchain</li>
              <li>Tamper-proof verification process</li>
              <li>Privacy-focused design</li>
              <li>Global accessibility</li>
              <li>Instant verification results</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 