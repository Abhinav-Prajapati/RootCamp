import { AuthLayout } from '@/components/layouts/auth-layout';
import { RegisterForm } from '@/features/auth/components/register-form';

export const RegisterRoute = () => {
  return (
    <AuthLayout
      title="Create Clearance"
      description="Register a new operative account"
    >
      <RegisterForm />
    </AuthLayout>
  );
};