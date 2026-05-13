import { AuthLayout } from '@/components/layouts/auth-layout';
import { LoginForm } from '@/features/auth/components/login-form';

export const LoginRoute = () => {
  return (
    <AuthLayout
      title="System Login"
      description="Enter your credentials to access the terminal"
    >
      <LoginForm />
    </AuthLayout>
  );
};