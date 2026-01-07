import { Header } from '@/components/Header';
import { RegistrationForm } from '@/components/RegistrationForm';

const RegisterPage = () => {
  return (
    <div className="min-h-screen bg-background stars-bg">
      <Header />
      <main className="container py-8 relative z-10">
        <div className="max-w-lg mx-auto">
          <h1 className="text-3xl font-bold mb-2 text-gradient">Register Satellite</h1>
          <p className="text-muted-foreground mb-8">Create a decentralized identity for your satellite</p>
          <RegistrationForm />
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
