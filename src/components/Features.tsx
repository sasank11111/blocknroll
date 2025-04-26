import { useRef, useEffect } from 'react';
import { Shield, Lock, Globe, FileText } from 'lucide-react';

export default function Features() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#features' && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="py-20 bg-quantum-white dark:bg-black-hole"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-black-hole dark:text-quantum-white sm:text-4xl">
            Features
          </h2>
          <p className="mt-4 text-lg text-deep-space dark:text-photon-gray">
            Discover the powerful features of our blockchain-based identity verification platform
          </p>
        </div>

        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Secure Verification
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Your documents are verified using blockchain technology, ensuring tamper-proof verification.
              </p>
            </div>

            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Privacy Protection
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Your personal information is encrypted and stored securely on the blockchain.
              </p>
            </div>

            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Global Access
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Verify your identity from anywhere in the world, anytime.
              </p>
            </div>

            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Document Management
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Easily manage and track your verified documents in one place.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}