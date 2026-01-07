import { useState } from 'react';
import { Header } from '@/components/Header';
import { TelemetryForm } from '@/components/TelemetryForm';
import { VerificationList, VerificationRecord } from '@/components/VerificationList';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const VerifyPage = () => {
  const [satelliteId, setSatelliteId] = useState<number>(1);
  const [records] = useState<VerificationRecord[]>([]);

  return (
    <div className="min-h-screen bg-background stars-bg">
      <Header />
      <main className="container py-8 relative z-10">
        <h1 className="text-3xl font-bold mb-2 text-gradient">Verify Telemetry</h1>
        <p className="text-muted-foreground mb-8">Submit and verify satellite telemetry data</p>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Satellite Token ID</Label>
              <Input
                type="number"
                value={satelliteId}
                onChange={(e) => setSatelliteId(parseInt(e.target.value) || 1)}
                placeholder="Enter satellite token ID"
              />
            </div>
            <TelemetryForm satelliteId={satelliteId} noradId="25544" />
          </div>
          <VerificationList records={records} />
        </div>
      </main>
    </div>
  );
};

export default VerifyPage;
