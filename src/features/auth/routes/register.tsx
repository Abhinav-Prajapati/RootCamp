import { AuthLayout } from '@/components/layouts/auth-layout';
import { RegisterForm } from '@/features/auth';

export const RegisterRoute = () => {
  return (
    <AuthLayout
      title="Register"
      description="Register a new account"
    >
      <RegisterForm />
    </AuthLayout>
  );
};