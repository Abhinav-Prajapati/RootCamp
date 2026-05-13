import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerWithEmail } from '../api/auth-api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Lock } from 'lucide-react';

export const RegisterForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthMessage({ type: '', text: '' });

    try {
      await registerWithEmail(email, password);
      setAuthMessage({ type: 'success', text: 'Registration successful! Please check your email to confirm.' });
    } catch (err: any) {
      setAuthMessage({ type: 'error', text: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <div className="space-y-2">
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="email"
            placeholder="operativedesk@rootcamp.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="pl-10 bg-black/50 border-blue-500/20 text-gray-200 h-10 focus-visible:ring-blue-500/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="pl-10 bg-black/50 border-blue-500/20 text-gray-200 h-10 focus-visible:ring-blue-500/50"
          />
        </div>
      </div>

      {authMessage.text && (
        <div className={`text-sm p-3 rounded-lg border ${authMessage.type === 'error'
          ? 'bg-red-500/10 text-red-400 border-red-500/30'
          : 'bg-green-500/10 text-green-400 border-green-500/30'
          }`}>
          {authMessage.text}
        </div>
      )}

      <div className="flex flex-col space-y-4 pt-2">
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all"
        >
          {isLoading ? 'Processing...' : 'Register Account'}
        </Button>

        <Link
          to="/auth/login"
          className="text-sm text-center text-gray-500 hover:text-blue-400 transition-colors"
        >
          Already an operative? Login here
        </Link>
      </div>
    </form>
  );
};