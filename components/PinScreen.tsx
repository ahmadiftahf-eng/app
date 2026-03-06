'use client';
import { useState, useEffect, useRef } from 'react';
import { Lock, Eye, EyeOff, RefreshCw, Wallet, Sparkles, ArrowRight } from 'lucide-react';

interface Props {
  onSuccess: () => void;
  isForgotMode?: boolean;
  onForgotPassword?: () => void;
}

export default function PinScreen({ onSuccess, isForgotMode = false, onForgotPassword }: Props) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Math challenge for forgot PIN
  const [mathChallenge, setMathChallenge] = useState<{ num1: number; num2: number; operator: string; answer: number } | null>(null);
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathError, setMathError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  // Generate math challenge
  useEffect(() => {
    if (isForgotMode) {
      generateMathChallenge();
    }
  }, [isForgotMode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [pin, confirmPin, isConfirming, mathAnswer]);

  const generateMathChallenge = () => {
    const operators = ['+', '-'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    const num1 = Math.floor(Math.random() * 20) + 1; // 1-20
    const num2 = Math.floor(Math.random() * 20) + 1; // 1-20
    
    let answer: number;
    if (operator === '+') {
      answer = num1 + num2;
    } else {
      // Make sure num1 >= num2 for easier subtraction
      const larger = Math.max(num1, num2);
      const smaller = Math.min(num1, num2);
      answer = larger - smaller;
      setMathChallenge({ num1: larger, num2: smaller, operator, answer });
      return;
    }
    
    setMathChallenge({ num1, num2, operator, answer });
  };

  const handleNumberClick = (num: string) => {
    setError('');
    if (isForgotMode && mathChallenge) {
      if (mathAnswer.length < 2) {
        setMathAnswer(prev => prev + num);
      }
    } else if (isConfirming) {
      if (confirmPin.length < 6) {
        setConfirmPin(prev => prev + num);
      }
    } else {
      if (pin.length < 6) {
        setPin(prev => prev + num);
      }
    }
  };

  const handleDelete = () => {
    setError('');
    if (isForgotMode && mathChallenge) {
      setMathAnswer(prev => prev.slice(0, -1));
    } else if (isConfirming) {
      setConfirmPin(prev => prev.slice(0, -1));
    } else {
      setPin(prev => prev.slice(0, -1));
    }
  };

  const handleMathSubmit = () => {
    if (mathChallenge && parseInt(mathAnswer) === mathChallenge.answer) {
      // Correct! Reset PIN
      setPin('');
      setConfirmPin('');
      setIsConfirming(true);
      setMathAnswer('');
      setAttempts(0);
    } else {
      setAttempts(prev => prev + 1);
      setMathAnswer('');
      setMathError('Jawaban salah, coba lagi!');
      if (attempts >= 4) {
        generateMathChallenge();
        setAttempts(0);
      }
    }
  };

  const handlePinSubmit = () => {
    if (isConfirming) {
      if (pin === confirmPin) {
        // Save PIN to localStorage
        localStorage.setItem('moneytracker_pin', pin);
        setIsAnimating(true);
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        setError('PIN tidak cocok, coba lagi');
        setConfirmPin('');
      }
    } else {
      if (pin.length === 6) {
        // Check if PIN exists
        const savedPin = localStorage.getItem('moneytracker_pin');
        if (savedPin) {
          if (pin === savedPin) {
            setIsAnimating(true);
            setTimeout(() => {
              onSuccess();
            }, 1500);
          } else {
            setError('PIN salah');
            setPin('');
          }
        } else {
          // First time, go to confirm
          setIsConfirming(true);
        }
      }
    }
  };

  // Auto submit when PIN is complete
  useEffect(() => {
    if (!isForgotMode && !isConfirming && pin.length === 6) {
      handlePinSubmit();
    } else if (!isForgotMode && isConfirming && confirmPin.length === 6) {
      handlePinSubmit();
    }
  }, [pin, confirmPin]);

  const currentPin = isForgotMode && mathChallenge ? mathAnswer : (isConfirming ? confirmPin : pin);

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-72 h-72 rounded-full bg-primary/10 blur-3xl animate-pulse"></div>
        <div className="absolute w-96 h-96 rounded-full bg-purple-500/10 blur-3xl animate-pulse" style={{ right: '-10%', bottom: '-10%', animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-sm px-6">
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <Wallet size={36} className="text-black" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Money<span className="text-primary">Tracker</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            {isForgotMode 
              ? 'Verifikasi identitas kamu' 
              : isConfirming 
                ? 'Konfirmasi PIN kamu' 
                : 'Masukkan PIN kamu'}
          </p>
        </div>

        {isForgotMode ? (
          // Math Challenge Mode
          <div className="bg-card rounded-3xl border border-border p-6">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Lock size={20} className="text-primary" />
              <span className="text-white font-medium">Verifikasi Matematika</span>
            </div>
            
            {mathChallenge && (
              <div className="text-center mb-6">
                <p className="text-zinc-400 text-sm mb-4">Silahkan hitung:</p>
                <div className="text-4xl font-bold text-white">
                  {mathChallenge.num1} <span className="text-primary">{mathChallenge.operator}</span> {mathChallenge.num2} = ?
                </div>
              </div>
            )}

            {/* PIN Dots Display */}
            <div className="flex justify-center gap-3 mb-6">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    mathAnswer.length > i 
                      ? 'bg-primary scale-110' 
                      : 'bg-zinc-800'
                  }`}
                />
              ))}
            </div>

            {mathError && (
              <p className="text-red-500 text-xs text-center mb-4">{mathError}</p>
            )}

            {/* Number Pad */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((num, i) => (
                <button
                  key={i}
                  onClick={() => num === 'del' ? handleDelete() : num ? handleNumberClick(num) : undefined}
                  disabled={!num}
                  className={`h-14 rounded-xl text-lg font-medium transition-all ${
                    num 
                      ? num === 'del'
                        ? 'bg-zinc-800 text-red-400 hover:bg-zinc-700'
                        : 'bg-zinc-800 text-white hover:bg-zinc-700'
                      : 'bg-transparent'
                  }`}
                >
                  {num === 'del' ? '⌫' : num}
                </button>
              ))}
            </div>

            <button
              onClick={handleMathSubmit}
              disabled={mathAnswer.length < 1}
              className="w-full bg-primary text-black font-semibold py-4 rounded-xl hover:bg-[#cbe63d] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              Verifikasi <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          // Normal PIN Mode
          <>
            {/* PIN Dots Display */}
            <div className="flex justify-center gap-4 mb-10">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    currentPin.length > i 
                      ? 'bg-primary scale-110' 
                      : 'bg-zinc-800 border border-zinc-700'
                  }`}
                />
              ))}
            </div>

            {error && (
              <p className="text-red-500 text-xs text-center mb-6">{error}</p>
            )}

            {/* Number Pad */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', showPin ? 'X' : '', '0', 'del'].map((num, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (num === 'del') handleDelete();
                    else if (num === 'X') setShowPin(false);
                    else if (num) handleNumberClick(num);
                  }}
                  disabled={!num}
                  className={`h-16 rounded-2xl text-xl font-medium transition-all ${
                    num 
                      ? num === 'del'
                        ? 'bg-zinc-800 text-red-400 hover:bg-zinc-700'
                        : 'bg-zinc-800 text-white hover:bg-zinc-700 active:scale-95'
                      : 'bg-transparent'
                  }`}
                >
                  {num === 'del' ? '⌫' : num === 'X' ? <EyeOff size={20} /> : num}
                </button>
              ))}
            </div>

            <div className="flex justify-center gap-4">
              <button 
                onClick={() => setShowPin(!showPin)}
                className="text-zinc-500 hover:text-white transition-colors flex items-center gap-2"
              >
                {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                <span className="text-xs">{showPin ? 'Sembunyikan' : 'Tampilkan'}</span>
              </button>
              
              <button 
                onClick={onForgotPassword}
                className="text-primary hover:text-[#cbe63d] transition-colors flex items-center gap-2"
              >
                <Lock size={18} />
                <span className="text-xs">Lupa PIN?</span>
              </button>
            </div>
          </>
        )}

        {/* Success Animation */}
        {isAnimating && (
          <div className="absolute inset-0 bg-background/90 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Sparkles size={40} className="text-black" />
              </div>
              <p className="text-white font-semibold text-lg animate-pulse">Selamat datang!</p>
            </div>
          </div>
        )}
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
        .animate-pulse {
          animation: pulse 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

