'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context-simple';
import { Mail, X, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface VerificationReminderProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
}

export function VerificationReminder({ isOpen, onClose, userEmail }: VerificationReminderProps) {
  const [isResending, setIsResending] = useState(false);
  const { resendVerification } = useAuth();

  if (!isOpen) return null;

  const handleResend = async () => {
    setIsResending(true);
    const result = await resendVerification(userEmail);
    setIsResending(false);
    
    if (result.success) {
      toast.success('Verification email sent! Please check your inbox.');
    }
  };

  const handleManualVerify = () => {
    // For demo purposes - manually verify the account
    const storedUserData = localStorage.getItem(`user_${userEmail}`);
    if (storedUserData) {
      const userData = JSON.parse(storedUserData);
      userData.emailVerified = true;
      localStorage.setItem(`user_${userEmail}`, JSON.stringify(userData));
      
      toast.success('Email verified successfully! Please login again.');
      onClose();
      
      // Refresh page to update state
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-gradient-to-br from-gray-900/95 to-purple-900/95 backdrop-blur-xl rounded-2xl border border-primary/30 shadow-2xl shadow-primary/20 animate-in zoom-in duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10"
        >
          <X size={24} />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 border-2 border-primary">
              <Mail className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">
              Verify Your Email
            </h2>
            <p className="text-white/70 text-sm">
              We sent a verification link to:
            </p>
            <p className="text-primary font-semibold mt-2">
              {userEmail}
            </p>
          </div>

          {/* Instructions */}
          <div className="bg-white/5 border border-primary/20 rounded-lg p-4 mb-6 space-y-2">
            <p className="text-white/80 text-sm">
              <span className="font-semibold">Didn't receive the email?</span>
            </p>
            <ul className="text-white/60 text-sm space-y-1 list-disc list-inside">
              <li>Check your spam/junk folder</li>
              <li>Verify the email address is correct</li>
              <li>Wait a few minutes and check again</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleResend}
              disabled={isResending}
              className="w-full py-3 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-primary/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isResending ? 'Sending...' : 'Resend Verification Email'}
            </button>

            {/* Demo Only - Manual Verification */}
            <div className="pt-4 border-t border-primary/20">
              <p className="text-white/50 text-xs text-center mb-3">
                <span className="bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">
                  DEMO MODE
                </span>
              </p>
              <button
                onClick={handleManualVerify}
                className="w-full py-3 border-2 border-green-500/50 text-green-300 font-semibold rounded-lg hover:bg-green-500/10 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle size={20} />
                Manually Verify (Demo Only)
              </button>
              <p className="text-white/40 text-xs text-center mt-2">
                Click this to instantly verify your account for testing
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 text-white/70 hover:text-white font-medium transition-colors"
            >
              I'll verify later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
