import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginWithEmail } from '../api/auth-api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Lock } from 'lucide-react';

export const LoginForm = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await loginWithEmail(email, password);
      navigate('/modules'); // Or wherever your protected route is
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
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

      {error && (
        <div className="text-sm p-3 rounded-lg border bg-red-500/10 text-red-400 border-red-500/30">
          {error}
        </div>
      )}

      <div className="flex flex-col space-y-4 pt-2">
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all"
        >
          {isLoading ? 'Processing...' : 'Initialize Session'}
        </Button>

        <Link
          to="/auth/register"
          className="text-sm text-center text-gray-500 hover:text-blue-400 transition-colors"
        >
          Need clearance? Register here
        </Link>
      </div>
    </form>
  );
};