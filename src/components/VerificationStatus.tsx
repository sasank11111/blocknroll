import React from 'react';
import { CheckCircle, Clock, XCircle, ArrowRight } from 'lucide-react';

export interface VerificationStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending' | 'failed';
  timestamp?: number;
}

interface VerificationStatusProps {
  steps: VerificationStep[];
  currentStep: number;
}

const VerificationStatus: React.FC<VerificationStatusProps> = ({ steps, currentStep }) => {
  const getStepIcon = (status: VerificationStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-8 h-8 text-crypto-emerald" />;
      case 'current':
        return <Clock className="w-8 h-8 text-blockchain-gold animate-pulse" />;
      case 'failed':
        return <XCircle className="w-8 h-8 text-red-500" />;
      default:
        return <div className="w-8 h-8 rounded-full border-2 border-gray-300 dark:border-gray-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-quantum-white dark:bg-deep-space rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-8">
        Verification Progress
      </h2>

      <div className="space-y-8">
        {steps.map((step, index) => (
          <div key={step.id} className="relative">
            {index < steps.length - 1 && (
              <div className="absolute left-4 top-14 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700 transform -translate-x-1/2" />
            )}
            
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 mt-1">
                {getStepIcon(step.status)}
              </div>
              
              <div className="flex-grow">
                <div className="flex items-center space-x-2">
                  <h3 className={`font-medium ${
                    step.status === 'current' 
                      ? 'text-blockchain-gold' 
                      : step.status === 'completed'
                      ? 'text-crypto-emerald'
                      : step.status === 'failed'
                      ? 'text-red-500'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.title}
                  </h3>
                  {step.timestamp && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(step.timestamp).toLocaleString()}
                    </span>
                  )}
                </div>
                
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  {step.description}
                </p>

                {step.status === 'current' && (
                  <div className="mt-3 flex items-center space-x-2">
                    <div className="flex-grow h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blockchain-gold"
                        style={{ width: `${((index + 1) / steps.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {Math.round(((index + 1) / steps.length) * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {currentStep < steps.length && (
        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Current step: {currentStep + 1} of {steps.length}
          </div>
          <div className="flex items-center text-sm text-crypto-emerald">
            <span>Next: {steps[currentStep + 1]?.title || 'Complete'}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationStatus; 