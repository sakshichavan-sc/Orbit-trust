/**
 * TELEMETRY SUBMISSION FORM
 * =========================
 * 
 * This form allows satellite operators to submit telemetry data.
 * 
 * TELEMETRY FLOW:
 * 1. User inputs satellite data (position, velocity, status)
 * 2. Data is hashed using keccak256
 * 3. User signs the hash with their wallet (simulating satellite signature)
 * 4. Full data is uploaded to IPFS
 * 5. Contract is called with hash, signature, and IPFS link
 * 6. Contract verifies signature matches satellite owner
 * 7. Verification result is recorded on-chain
 */

import { useState } from 'react';
import { ethers } from 'ethers';
import { Radio, Loader2, CheckCircle2, XCircle, MapPin, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { useWallet } from '@/hooks/useWallet';
import { Explain } from '@/components/ExplanationTooltip';
import { uploadToIPFS, createTelemetryData } from '@/lib/ipfs';
import { CONTRACT_ADDRESSES, TELEMETRY_VERIFIER_ABI } from '@/lib/contracts';

interface TelemetryFormProps {
  satelliteId?: number;
  noradId?: string;
  onSuccess?: (recordId: number, verified: boolean) => void;
}

type SubmissionStep = 'input' | 'hashing' | 'signing' | 'uploading' | 'verifying' | 'success' | 'error';

export function TelemetryForm({ satelliteId, noradId, onSuccess }: TelemetryFormProps) {
  const { signer, isConnected } = useWallet();
  const { toast } = useToast();
  
  // Form state - Position
  const [latitude, setLatitude] = useState('0');
  const [longitude, setLongitude] = useState('0');
  const [altitude, setAltitude] = useState('400');
  
  // Form state - Velocity
  const [velocityX, setVelocityX] = useState('7.66');
  const [velocityY, setVelocityY] = useState('0');
  const [velocityZ, setVelocityZ] = useState('0');
  
  // Form state - Status
  const [power, setPower] = useState([85]);
  const [temperature, setTemperature] = useState([22]);
  const [signalStrength, setSignalStrength] = useState([-65]);
  
  // Process state
  const [step, setStep] = useState<SubmissionStep>('input');
  const [dataHash, setDataHash] = useState<string>('');
  const [signature, setSignature] = useState<string>('');
  const [ipfsHash, setIpfsHash] = useState<string>('');
  const [recordId, setRecordId] = useState<number | null>(null);
  const [verified, setVerified] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !signer || !satelliteId) {
      toast({
        title: "Cannot submit telemetry",
        description: "Connect wallet and select a satellite first",
        variant: "destructive",
      });
      return;
    }

    try {
      // Step 1: Create telemetry data object
      const telemetryData = createTelemetryData(
        satelliteId,
        noradId || '',
        {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          altitude: parseFloat(altitude),
        },
        {
          x: parseFloat(velocityX),
          y: parseFloat(velocityY),
          z: parseFloat(velocityZ),
        },
        {
          power: power[0],
          temperature: temperature[0],
          signalStrength: signalStrength[0],
        }
      );
      
      // Step 2: Hash the data
      setStep('hashing');
      
      /**
       * HASHING EXPLAINED:
       * - We convert the telemetry object to a JSON string
       * - Then hash it using keccak256
       * - This produces a unique 32-byte "fingerprint"
       * - Any change to the data would produce a different hash
       */
      const dataString = JSON.stringify(telemetryData);
      const hash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
      setDataHash(hash);
      
      // Step 3: Sign the hash
      setStep('signing');
      
      /**
       * SIGNING EXPLAINED:
       * - The wallet uses its private key to sign the hash
       * - This produces a signature that proves "this wallet approved this data"
       * - Anyone can verify the signature using the public key
       * - The contract uses ecrecover() to check if signer matches satellite owner
       */
      const sig = await signer.signMessage(ethers.getBytes(hash));
      setSignature(sig);
      
      // Add hash and signature to telemetry data
      telemetryData.dataHash = hash;
      telemetryData.signature = sig;
      
      // Step 4: Upload to IPFS
      setStep('uploading');
      const cid = await uploadToIPFS(telemetryData);
      setIpfsHash(cid);
      
      // Step 5: Submit to contract for verification
      setStep('verifying');
      
      const contract = new ethers.Contract(
        CONTRACT_ADDRESSES.TELEMETRY_VERIFIER,
        TELEMETRY_VERIFIER_ABI,
        signer
      );
      
      // Call submitTelemetry function
      const tx = await contract.submitTelemetry(
        satelliteId,
        hash,
        cid,
        sig
      );
      
      const receipt = await tx.wait();
      
      // Parse event to get record ID and verification result
      const event = receipt.logs.find((log: ethers.Log) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'TelemetrySubmitted';
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsed = contract.interface.parseLog(event);
        const newRecordId = Number(parsed?.args.recordId);
        const isVerified = parsed?.args.verified;
        
        setRecordId(newRecordId);
        setVerified(isVerified);
        onSuccess?.(newRecordId, isVerified);
      }
      
      setStep('success');
      
      toast({
        title: verified ? "Telemetry Verified! ✅" : "Telemetry Submitted ⚠️",
        description: verified 
          ? "Signature matched satellite owner"
          : "Signature did not match - data may be spoofed",
        variant: verified ? "default" : "destructive",
      });
      
    } catch (err: unknown) {
      console.error('Telemetry submission error:', err);
      setError(err instanceof Error ? err.message : 'Submission failed');
      setStep('error');
    }
  };

  /**
   * Reset form
   */
  const handleReset = () => {
    setStep('input');
    setDataHash('');
    setSignature('');
    setIpfsHash('');
    setRecordId(null);
    setVerified(false);
    setError('');
  };

  // Success state
  if (step === 'success') {
    return (
      <Card className={`space-card ${verified ? 'border-success/50 glow-success' : 'border-destructive/50 glow-error'}`}>
        <CardContent className="pt-6 text-center space-y-4">
          <div className={`inline-flex p-4 rounded-full ${verified ? 'bg-success/20' : 'bg-destructive/20'}`}>
            {verified ? (
              <CheckCircle2 className="h-12 w-12 text-success" />
            ) : (
              <XCircle className="h-12 w-12 text-destructive" />
            )}
          </div>
          
          <h3 className="text-2xl font-bold">
            {verified ? 'Telemetry Verified!' : 'Verification Failed'}
          </h3>
          
          <p className="text-muted-foreground">
            {verified 
              ? 'The signature matches the satellite owner. This telemetry is authentic.'
              : 'The signature does not match. This could indicate spoofed data.'}
          </p>
          
          <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Record ID:</span>
              <span className="font-mono">#{recordId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data Hash:</span>
              <span className="font-mono text-xs">{dataHash.slice(0, 20)}...</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground"><Explain term="IPFS" />:</span>
              <span className="font-mono text-xs">{ipfsHash.slice(0, 20)}...</span>
            </div>
          </div>
          
          <Button onClick={handleReset} className="w-full">
            Submit More Telemetry
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (step === 'error') {
    return (
      <Card className="space-card border-destructive/50">
        <CardContent className="pt-6 text-center space-y-4">
          <XCircle className="h-12 w-12 text-destructive mx-auto" />
          <h3 className="text-xl font-bold">Submission Failed</h3>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={handleReset} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Processing state
  if (step !== 'input') {
    return (
      <Card className="space-card">
        <CardContent className="pt-6 text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-lg">
            {step === 'hashing' && 'Computing keccak256 hash...'}
            {step === 'signing' && 'Please sign in MetaMask...'}
            {step === 'uploading' && 'Uploading to IPFS...'}
            {step === 'verifying' && 'Verifying on blockchain...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="space-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-primary" />
          Submit Telemetry
        </CardTitle>
        <CardDescription>
          Send position and status data for verification
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Position Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MapPin className="h-4 w-4 text-primary" />
              Position
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Latitude (°)</Label>
                <Input
                  type="number"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Longitude (°)</Label>
                <Input
                  type="number"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Altitude (km)</Label>
                <Input
                  type="number"
                  value={altitude}
                  onChange={(e) => setAltitude(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </div>

          {/* Velocity Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Gauge className="h-4 w-4 text-accent" />
              Velocity (km/s)
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={velocityX}
                  onChange={(e) => setVelocityX(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={velocityY}
                  onChange={(e) => setVelocityY(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={velocityZ}
                  onChange={(e) => setVelocityZ(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </div>

          {/* Status Section */}
          <div className="space-y-4">
            <div className="text-sm font-medium">Status</div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label>Power Level</Label>
                  <span className="font-mono text-primary">{power[0]}%</span>
                </div>
                <Slider
                  value={power}
                  onValueChange={setPower}
                  max={100}
                  step={1}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label>Temperature</Label>
                  <span className="font-mono text-primary">{temperature[0]}°C</span>
                </div>
                <Slider
                  value={temperature}
                  onValueChange={setTemperature}
                  min={-50}
                  max={100}
                  step={1}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label>Signal Strength</Label>
                  <span className="font-mono text-primary">{signalStrength[0]} dBm</span>
                </div>
                <Slider
                  value={signalStrength}
                  onValueChange={setSignalStrength}
                  min={-120}
                  max={-20}
                  step={1}
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={!isConnected || !satelliteId}
          >
            Submit & Verify Telemetry
          </Button>
          
          {!satelliteId && (
            <p className="text-sm text-center text-muted-foreground">
              Select a satellite first
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
