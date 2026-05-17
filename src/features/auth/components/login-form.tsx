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
    <form onSubmit={handleLogin} className="space-y-4 font-orbitron">
      <div className="space-y-2">
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="pl-10 bg-black/20 border-primary/20 text-foreground h-10 focus-visible:ring-primary/50"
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
            className="pl-10 bg-black/20 border-primary/20 text-foreground h-10 focus-visible:ring-primary/50"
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
          variant="default"
          className="w-full mt-4"
        >
          {isLoading ? 'Initializing...' : 'Log-in'}
        </Button>

        <Link
          to="/auth/register"
          className="text-xs text-center text-muted-foreground hover:text-primary transition-colors mt-6 uppercase tracking-widest font-mono"
        >
          Need an account? Register here
        </Link>
      </div>
    </form>
  );
};