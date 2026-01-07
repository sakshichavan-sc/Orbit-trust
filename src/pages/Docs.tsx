import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Explain } from '@/components/ExplanationTooltip';

const DocsPage = () => {
  return (
    <div className="min-h-screen bg-background stars-bg">
      <Header />
      <main className="container py-8 relative z-10 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2 text-gradient">Learn ORBIT-ID</h1>
        <p className="text-muted-foreground mb-8">Understand how decentralized satellite identity works</p>
        
        <div className="space-y-6">
          <Card className="space-card">
            <CardHeader><CardTitle>🔑 How Identity Works</CardTitle></CardHeader>
            <CardContent className="text-muted-foreground space-y-2">
              <p>Each satellite is assigned a <Explain term="DID" /> - a unique blockchain-based identity.</p>
              <p>The identity includes a <Explain term="PUBLIC_KEY" /> stored on-chain and a <Explain term="PRIVATE_KEY" /> kept by the operator.</p>
            </CardContent>
          </Card>

          <Card className="space-card">
            <CardHeader><CardTitle>📡 Telemetry Verification</CardTitle></CardHeader>
            <CardContent className="text-muted-foreground space-y-2">
              <p><Explain term="TELEMETRY" /> data is hashed using <Explain term="KECCAK256" /> and signed with the satellite's private key.</p>
              <p>The smart contract verifies the <Explain term="SIGNATURE" /> matches the registered owner.</p>
            </CardContent>
          </Card>

          <Card className="space-card">
            <CardHeader><CardTitle>💾 IPFS Storage</CardTitle></CardHeader>
            <CardContent className="text-muted-foreground space-y-2">
              <p>Full data is stored on <Explain term="IPFS" />, with only the <Explain term="CID" /> recorded on-chain.</p>
              <p>This keeps blockchain costs low while ensuring data integrity.</p>
            </CardContent>
          </Card>

          <Card className="space-card">
            <CardHeader><CardTitle>⛓️ Blockchain Layer</CardTitle></CardHeader>
            <CardContent className="text-muted-foreground space-y-2">
              <p>Built on <Explain term="POLYGON" /> Amoy testnet for fast, cheap transactions.</p>
              <p><Explain term="SMART_CONTRACT" />s handle registration and verification trustlessly.</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default DocsPage;
