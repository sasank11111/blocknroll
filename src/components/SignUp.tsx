import React from 'react';
import AuthForm from './AuthForm';

export default function SignUp() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-quantum-white dark:bg-black-hole py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-black-hole dark:text-quantum-white">
            Create a new account
          </h2>
          <p className="mt-2 text-sm text-deep-space dark:text-photon-gray">
            Or{' '}
            <a href="/login" className="font-medium text-crypto-emerald hover:text-crypto-emerald/80">
              sign in to your existing account
            </a>
          </p>
        </div>
        <AuthForm isLogin={false} />
      </div>
    </div>
  );
} 