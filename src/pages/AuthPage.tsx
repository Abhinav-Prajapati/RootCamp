import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Terminal, Mail, Lock, ArrowLeft } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthMessage({ type: '', text: '' });

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setAuthMessage({ type: 'success', text: 'Registration successful! Please check your email to confirm.' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/modules');
      }
    } catch (err: any) {
      setAuthMessage({ type: 'error', text: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background ambient glows */}
      <div className="absolute top-[-10%] left-[-10%] w-125 h-125 rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-150 h-150 rounded-full bg-blue-900/20 blur-[150px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />

      <div className="z-10 w-full max-w-md">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white hover:bg-transparent mb-6 pl-0"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <Card className="bg-[#0a0f1c]/90 border-blue-500/30 backdrop-blur-md shadow-[0_0_40px_rgba(59,130,246,0.1)]">
          <CardHeader className="space-y-1 text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <Terminal className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-gray-100">
              {isSignUp ? 'Create Clearance' : 'System Login'}
            </CardTitle>
            <CardDescription className="text-gray-400">
              {isSignUp ? 'Register a new operative account' : 'Enter your credentials to access the terminal'}
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleAuth}>
            <CardContent className="space-y-4">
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
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all"
              >
                {isLoading ? 'Processing...' : (isSignUp ? 'Register Account' : 'Initialize Session')}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setAuthMessage({ type: '', text: '' });
                }}
                className="text-sm text-gray-500 hover:text-blue-400 transition-colors"
              >
                {isSignUp ? 'Already an operative? Login here' : 'Need clearance? Register here'}
              </button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}