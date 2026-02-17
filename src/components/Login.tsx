import { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, Wallet, ShieldAlert, AlertTriangle } from 'lucide-react';
import { verifyCredentials, isRateLimited } from '@/utils/auth';

interface LoginProps {
  onLoginSuccess: () => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockoutTimer, setLockoutTimer] = useState(0);
  const [shake, setShake] = useState(false);

  // Countdown timer for rate-limiting lockout
  useEffect(() => {
    if (lockoutTimer <= 0) return;
    const interval = setInterval(() => {
      setLockoutTimer((prev) => {
        if (prev <= 1) {
          setError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTimer]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Check rate limit before even trying
    const { limited, remainingSeconds } = isRateLimited();
    if (limited) {
      setLockoutTimer(remainingSeconds);
      setError(`Conta bloqueada temporariamente. Aguarde ${remainingSeconds} segundos.`);
      triggerShake();
      return;
    }

    setIsLoading(true);

    // Small delay to prevent timing attacks and show loading state
    await new Promise((resolve) => setTimeout(resolve, 600));

    const result = await verifyCredentials(formData.email, formData.password);

    setIsLoading(false);

    if (result.success) {
      // Store authentication state
      if (formData.rememberMe) {
        localStorage.setItem('financeapp_auth', 'true');
        localStorage.setItem('financeapp_user', formData.email);
      } else {
        sessionStorage.setItem('financeapp_auth', 'true');
        sessionStorage.setItem('financeapp_user', formData.email);
      }
      onLoginSuccess();
    } else {
      setError(result.error || 'Credenciais inválidas.');
      triggerShake();

      // If rate-limited after this attempt, start countdown
      const rateLimitCheck = isRateLimited();
      if (rateLimitCheck.limited) {
        setLockoutTimer(rateLimitCheck.remainingSeconds);
      }
    }
  };

  const isLocked = lockoutTimer > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-emerald-600 mb-4 shadow-2xl shadow-emerald-500/50">
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">FinanceApp</h1>
          <p className="text-purple-200 text-sm">Controle suas finanças de forma inteligente</p>
        </div>

        {/* Login Card */}
        <div
          className={`bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-purple-100/20 transition-transform ${shake ? 'animate-shake' : ''
            }`}
          style={
            shake
              ? {
                animation: 'shake 0.5s ease-in-out',
              }
              : undefined
          }
        >
          <div className="p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-1">Bem-vindo de volta</h2>
              <p className="text-slate-500 text-sm">Faça login para continuar</p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                className={`mb-5 p-3.5 rounded-xl flex items-start gap-3 text-sm ${isLocked
                    ? 'bg-red-50 border-2 border-red-200 text-red-700'
                    : 'bg-amber-50 border-2 border-amber-200 text-amber-700'
                  }`}
              >
                {isLocked ? (
                  <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                )}
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                  E-mail
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={20} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (error) setError(null);
                    }}
                    className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all ${error && !isLocked ? 'border-amber-300' : 'border-slate-200'
                      }`}
                    placeholder="seu@email.com"
                    disabled={isLoading || isLocked}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                  Senha
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={20} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (error) setError(null);
                    }}
                    className={`w-full pl-12 pr-12 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all ${error && !isLocked ? 'border-amber-300' : 'border-slate-200'
                      }`}
                    placeholder="Digite sua senha"
                    disabled={isLoading || isLocked}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                    className="w-4 h-4 rounded border-2 border-slate-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    disabled={isLoading || isLocked}
                  />
                  <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
                    Lembrar de mim
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || isLocked}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verificando...
                  </>
                ) : isLocked ? (
                  <>
                    <ShieldAlert className="w-5 h-5" />
                    Bloqueado ({lockoutTimer}s)
                  </>
                ) : (
                  'Entrar'
                )}
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-8 py-4 border-t-2 border-slate-100">
            <p className="text-xs text-center text-slate-500">
              Ao continuar, você concorda com nossos{' '}
              <button className="text-emerald-600 hover:text-emerald-700 font-medium">
                Termos de Uso
              </button>{' '}
              e{' '}
              <button className="text-emerald-600 hover:text-emerald-700 font-medium">
                Política de Privacidade
              </button>
            </p>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-6 flex items-center justify-center gap-2 text-purple-200/60">
          <ShieldAlert className="w-4 h-4" />
          <p className="text-xs">Protegido com criptografia SHA-256</p>
        </div>
      </div>

      {/* Shake animation keyframes */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
