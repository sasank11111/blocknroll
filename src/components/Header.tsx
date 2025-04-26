import { Menu, Sun, Moon, Shield, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWalletMenuOpen, setIsWalletMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', `#${id}`);
    }
  };

  return (
    <header className="bg-quantum-white dark:bg-black-hole border-b border-photon-gray dark:border-dark-matter transition-colors duration-200 sticky top-0 z-50">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex w-full items-center justify-between py-6">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <Shield className="h-8 w-8 text-crypto-emerald group-hover:text-crypto-emerald/80 transition-colors duration-200" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">Block 'n' Roll</span>
                <span className="text-base font-semibold bg-accent-gradient bg-clip-text text-transparent">Identity Verification</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {!user ? (
              <>
                <button
                  onClick={() => scrollToSection('features')}
                  className="text-base font-medium text-black-hole dark:text-quantum-white hover:text-deep-space dark:hover:text-crypto-emerald transition-colors"
                >
                  Features
                </button>
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-base font-medium text-black-hole dark:text-quantum-white hover:text-deep-space dark:hover:text-crypto-emerald transition-colors"
                >
                  How It Works
                </button>
                <Link to="/learn-more" className="text-black-hole dark:text-quantum-white hover:text-crypto-emerald dark:hover:text-crypto-emerald">
                  Learn More
                </Link>
              </>
            ) : (
              <>
                {user.role === 'uploader' ? (
                  <Link
                    to="/dashboard"
                    className="text-base font-medium text-black-hole dark:text-quantum-white hover:text-deep-space dark:hover:text-crypto-emerald transition-colors"
                  >
                    Upload Document
                  </Link>
                ) : user.role === 'verifier' ? (
                  <Link
                    to="/verifier"
                    className="text-base font-medium text-black-hole dark:text-quantum-white hover:text-deep-space dark:hover:text-crypto-emerald transition-colors"
                  >
                    Verify Document
                  </Link>
                ) : null}

                <Link to="/learn-more" className="text-black-hole dark:text-quantum-white hover:text-crypto-emerald dark:hover:text-crypto-emerald">
                  Learn More
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-quantum-white" />
              ) : (
                <Moon className="h-5 w-5 text-black-hole" />
              )}
            </button>

            {!user ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-md border border-deep-space text-deep-space hover:bg-deep-space hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-md bg-deep-space text-white hover:bg-deep-space/90 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-md bg-error text-white hover:bg-error/90 transition-colors"
                >
                  Logout
                </button>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors lg:hidden"
            >
              {isMenuOpen ? <X className="h-5 w-5 text-black-hole dark:text-quantum-white" /> : <Menu className="h-5 w-5 text-black-hole dark:text-quantum-white" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4">
            {!user ? (
              <>
                <button
                  onClick={() => {
                    scrollToSection('features');
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                >
                  Features
                </button>
                <button
                  onClick={() => {
                    scrollToSection('how-it-works');
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                >
                  How It Works
                </button>
                <Link
                  to="/login"
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                >
                  Sign Up
                </Link>
                <Link
                  to="/learn-more"
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Learn More
                </Link>
              </>
            ) : (
              <>
                {user.role === 'uploader' && (
                  <Link
                    to="/dashboard"
                    className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                  >
                    Upload Document
                  </Link>
                )}
                {user.role === 'verifier' && (
                  <Link
                    to="/verifier"
                    className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                  >
                    Verify Document
                  </Link>
                )}

                <Link
                  to="/learn-more"
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Learn More
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-base font-medium text-black-hole dark:text-quantum-white hover:bg-photon-gray dark:hover:bg-dark-matter transition-colors"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}