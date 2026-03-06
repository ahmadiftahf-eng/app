'use client';
import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Fingerprint, HelpCircle, ArrowLeft } from 'lucide-react';

interface Props {
  onUnlock: () => void;
}

// Generate random math question
const generateMathQuestion = () => {
  const operators = ['+', '-', '×'];
  const operator = operators[Math.floor(Math.random() * operators.length)];
  let num1, num2, answer;

  if (operator === '×') {
    num1 = Math.floor(Math.random() * 10) + 1; // 1-10
    num2 = Math.floor(Math.random() * 10) + 1; // 1-10
    answer = num1 * num2;
  } else if (operator === '-') {
    num1 = Math.floor(Math.random() * 50) + 10; // 10-59
    num2 = Math.floor(Math.random() * num1); // Always positive result
    answer = num1 - num2;
  } else {
    num1 = Math.floor(Math.random() * 50) + 1;
    num2 = Math.floor(Math.random() * 50) + 1;
    answer = num1 + num2;
  }

  return { num1, num2, operator, answer };
};

export default function LockScreen({ onUnlock }: Props) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(false);
  
  // Forgot PIN State
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [mathQuestions, setMathQuestions] = useState<{num1: number, num2: number, operator: string, answer: number}[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [mathError, setMathError] = useState('');

  useEffect(() => {
    const storedPin = localStorage.getItem('app-pin');
    if (!storedPin) {
      setIsSettingUp(true);
    }
  }, []);

  // Start math challenge for forgot PIN
  const startMathChallenge = () => {
    const questions = [];
    for (let i = 0; i < 5; i++) {
      questions.push(generateMathQuestion());
    }
    setMathQuestions(questions);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setMathError('');
    setShowForgotPin(true);
  };

  const handleMathAnswer = (answer: string) => {
    const newAnswers = [...userAnswers, answer];
    setUserAnswers(newAnswers);
    
    const currentQ = mathQuestions[currentQuestionIndex];
    
    if (parseInt(answer) !== currentQ.answer) {
      // Wrong answer - restart
      setMathError('Jawaban salah! Mulai ulang dari awal.');
      setTimeout(() => {
        setShowForgotPin(false);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);
        setMathError('');
      }, 1500);
      return;
    }
    
    if (currentQuestionIndex < 4) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // All 5 questions correct - reset PIN
      localStorage.removeItem('app-pin');
      setShowForgotPin(false);
      setIsSettingUp(true);
      setPin('');
      setConfirmPin('');
      setIsConfirming(false);
      alert('Benar semua! PIN direset. Silakan buat PIN baru.');
    }
  };

  const handlePinPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');

      if (newPin.length === 4) {
        if (isSettingUp) {
          if (!isConfirming) {
            setConfirmPin(newPin);
            setIsConfirming(true);
            setPin('');
          } else {
            if (newPin === confirmPin) {
              localStorage.setItem('app-pin', newPin);
              onUnlock();
            } else {
              setError('PIN tidak cocok! Coba lagi.');
              setPin('');
              setConfirmPin('');
              setIsConfirming(false);
            }
          }
        } else {
          const storedPin = localStorage.getItem('app-pin');
          if (newPin === storedPin) {
            onUnlock();
          } else {
            setError('PIN salah! Coba lagi.');
            setPin('');
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const handleReset = () => {
    setIsSettingUp(false);
    setPin('');
    setConfirmPin('');
    setIsConfirming(false);
    setError('');
    localStorage.removeItem('app-pin');
  };

  const numPad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col items-center justify-center animate-in fade-in duration-500">
      {/* Logo/Icon */}
      <div className="mb-10 relative">
        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center">
          <Lock className="text-primary" size={36} />
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-card rounded-full flex items-center justify-center border border-border">
          <Fingerprint size={16} className="text-primary" />
        </div>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold text-white mb-2">
        {isSettingUp ? (isConfirming ? 'Konfirmasi PIN' : 'Buat PIN') : 'Masukkan PIN'}
      </h2>
      <p className="text-zinc-500 text-sm mb-8">
        {isSettingUp ? (isConfirming ? 'Masukkan PIN yang sama' : 'Buat PIN 4 digit untuk keamanan') : 'Masukkan 4 digit PIN Anda'}
      </p>

      {/* PIN Dots */}
      <div className="flex gap-4 mb-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-all duration-200 ${
              pin.length > i ? 'bg-primary scale-110' : 'bg-zinc-800 border border-zinc-700'
            }`}
          />
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm mb-4 animate-in shake">{error}</p>
      )}

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-4 max-w-[280px]">
        {numPad.map((num, index) => (
          <button
            key={index}
            onClick={() => num === 'del' ? handleDelete() : num && handlePinPress(num)}
            disabled={num === ''}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-semibold transition-all active:scale-95 ${
              num === '' 
                ? 'invisible' 
                : 'bg-card border border-zinc-800 text-white hover:bg-zinc-800 hover:border-primary/30'
            }`}
          >
            {num === 'del' ? (
              <span className="text-lg"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg></span>
            ) : num}
          </button>
        ))}
      </div>

      {/* Toggle Show PIN */}
      {!isSettingUp && !showForgotPin && (
        <>
          <button 
            onClick={() => setShowPin(!showPin)}
            className="mt-4 flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
          >
            {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
            <span className="text-sm">{showPin ? 'Sembunyikan' : 'Tampilkan'} PIN</span>
          </button>
          
          {/* Lupa PIN Button */}
          <button 
            onClick={startMathChallenge}
            className="mt-3 flex items-center gap-2 text-primary hover:text-[#cbe63d] transition-colors"
          >
            <HelpCircle size={16} />
            <span className="text-sm">Lupa PIN?</span>
          </button>
        </>
      )}

      {/* Reset Button (for setup) */}
      {isSettingUp && !isConfirming && (
        <button 
          onClick={handleReset}
          className="mt-4 text-zinc-600 hover:text-zinc-400 text-xs transition-colors"
        >
          Lewati / Skip
        </button>
      )}

      {/* FORGOT PIN: Math Challenge */}
      {showForgotPin && mathQuestions.length > 0 && (
        <div className="absolute inset-0 z-50 bg-background flex flex-col items-center justify-center p-6">
          <button 
            onClick={() => setShowForgotPin(false)}
            className="absolute top-6 left-6 p-2 text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={24} />
          </button>
          
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
            <HelpCircle className="text-red-500" size={32} />
          </div>
          
          <h3 className="text-xl font-bold text-white mb-2 text-center">Lupa PIN?</h3>
          <p className="text-zinc-500 text-sm mb-6 text-center">
            Jawab 5 soal matematika untuk reset PIN
          </p>
          
          {/* Progress */}
          <div className="flex gap-2 mb-8">
            {mathQuestions.map((_, idx) => (
              <div 
                key={idx}
                className={`w-3 h-3 rounded-full transition-all ${
                  idx < currentQuestionIndex 
                    ? 'bg-primary' 
                    : idx === currentQuestionIndex 
                      ? 'bg-primary animate-pulse' 
                      : 'bg-zinc-800'
                }`}
              />
            ))}
          </div>
          
          {/* Question */}
          <div className="bg-card border border-zinc-800 rounded-2xl p-8 mb-8 w-full max-w-xs">
            <p className="text-zinc-500 text-xs text-center mb-4">
              SOAL {currentQuestionIndex + 1} DARI 5
            </p>
            <p className="text-4xl font-bold text-white text-center mb-6">
              {mathQuestions[currentQuestionIndex].num1} {mathQuestions[currentQuestionIndex].operator} {mathQuestions[currentQuestionIndex].num2} = ?
            </p>
            
            {/* Quick Answer Buttons */}
            <div className="grid grid-cols-3 gap-3">
              {[
                mathQuestions[currentQuestionIndex].answer,
                mathQuestions[currentQuestionIndex].answer + Math.floor(Math.random() * 10) + 1,
                mathQuestions[currentQuestionIndex].answer - Math.floor(Math.random() * 5) - 1
              ].sort(() => Math.random() - 0.5).map((ans, idx) => (
                <button
                  key={idx}
                  onClick={() => handleMathAnswer(ans.toString())}
                  className="py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl border border-zinc-700 hover:border-primary transition-all"
                >
                  {ans}
                </button>
              ))}
            </div>
          </div>
          
          {mathError && (
            <p className="text-red-500 text-sm animate-pulse">{mathError}</p>
          )}
          
          <p className="text-zinc-600 text-xs mt-4">
            Jika salah 1 soal, akan dimulai ulang
          </p>
        </div>
      )}
    </div>
  );
}

