/**
 * DASHBOARD PAGE (INDEX)
 * ======================
 * Main landing page showing overview of ORBIT-ID system.
 */

import { Satellite, Shield, Radio, Database, Rocket, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { StatsCard } from '@/components/StatsCard';
import { useWallet } from '@/hooks/useWallet';
import logo from '@/assets/logo.png';

const Index = () => {
  const { isConnected } = useWallet();

  return (
    <div className="min-h-screen bg-background stars-bg">
      <Header />
      
      <main className="container py-8 relative z-10">
        {/* Hero Section */}
        <section className="text-center py-12 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm">
            <Satellite className="h-4 w-4" />
            Decentralized Identity for Space Systems
          </div>
          
          {/* Hero Logo */}
          <div className="flex justify-center">
            <img 
              src={logo} 
              alt="ORBIT-ID Logo" 
              className="h-48 md:h-64 w-auto animate-float"
            />
          </div>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A blockchain-based identity layer for satellites. Verify telemetry authenticity and establish trust across organizations.
          </p>
          
          <div className="flex justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="glow-border">
                <Rocket className="mr-2 h-5 w-5" />
                Register Satellite
              </Button>
            </Link>
            <Link to="/docs">
              <Button size="lg" variant="outline">
                Learn How It Works
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 py-8">
          <StatsCard icon={Satellite} label="Registered Satellites" value="—" variant="primary" />
          <StatsCard icon={Shield} label="Verified Telemetry" value="—" variant="success" />
          <StatsCard icon={Radio} label="Active DIDs" value="—" variant="warning" />
          <StatsCard icon={Database} label="IPFS Records" value="—" />
        </section>

        {/* Features */}
        <section className="grid md:grid-cols-3 gap-6 py-8">
          <Card className="space-card border-border/50 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Cryptographic Identity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Each satellite gets a unique on-chain identity with ECDSA keypair for signing telemetry data.
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card className="space-card border-border/50 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-accent" />
                Telemetry Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Verify that telemetry data came from the authentic satellite using on-chain signature verification.
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card className="space-card border-border/50 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-success" />
                IPFS Storage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Full telemetry data stored on IPFS, with content-addressed hashes verified on-chain.
              </CardDescription>
            </CardContent>
          </Card>
        </section>

        {!isConnected && (
          <section className="text-center py-8">
            <Card className="space-card border-primary/30 max-w-md mx-auto">
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-4">
                  Connect your MetaMask wallet to start registering satellites and verifying telemetry.
                </p>
              </CardContent>
            </Card>
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
