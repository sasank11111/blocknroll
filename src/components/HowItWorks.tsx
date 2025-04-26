import { useRef, useEffect } from 'react';

export default function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#how-it-works' && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-20 bg-quantum-white dark:bg-black-hole"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-black-hole dark:text-quantum-white sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-lg text-deep-space dark:text-photon-gray">
            A simple three-step process to verify your documents
          </p>
        </div>

        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <span className="text-xl font-bold">1</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Upload Documents
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Securely upload your documents through our encrypted platform. Your data is protected with blockchain technology.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <span className="text-xl font-bold">2</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Verification Process
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Our system verifies your documents using advanced algorithms and blockchain validation.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white dark:bg-dark-matter p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-crypto-emerald text-white">
                <span className="text-xl font-bold">3</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-black-hole dark:text-quantum-white">
                Get Verified
              </h3>
              <p className="mt-2 text-deep-space dark:text-photon-gray">
                Receive your verified documents with a unique blockchain hash for future reference.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 