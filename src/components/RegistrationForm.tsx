/**
 * SATELLITE REGISTRATION FORM
 * ===========================
 * 
 * This form allows users to register a new satellite identity on the blockchain.
 * 
 * REGISTRATION FLOW:
 * 1. User fills in satellite details (NORAD ID, name)
 * 2. A new keypair is generated for the satellite
 * 3. Metadata is uploaded to IPFS
 * 4. Contract is called to register on-chain
 * 5. User signs the transaction in MetaMask
 * 6. Satellite DID is created!
 */

import { useState } from 'react';
import { ethers } from 'ethers';
import { Rocket, Loader2, CheckCircle2, AlertCircle, Key, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useWallet } from '@/hooks/useWallet';
import { Explain } from '@/components/ExplanationTooltip';
import { uploadToIPFS, createSatelliteMetadata } from '@/lib/ipfs';
import { CONTRACT_ADDRESSES, SATELLITE_REGISTRY_ABI } from '@/lib/contracts';

interface RegistrationFormProps {
  onSuccess?: (tokenId: number) => void;
}

type RegistrationStep = 'input' | 'generating' | 'uploading' | 'signing' | 'confirming' | 'success' | 'error';

export function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const { address, signer, isConnected } = useWallet();
  const { toast } = useToast();
  
  // Form state
  const [noradId, setNoradId] = useState('');
  const [name, setName] = useState('');
  const [orbitType, setOrbitType] = useState<string>('');
  const [operator, setOperator] = useState('');
  
  // Process state
  const [step, setStep] = useState<RegistrationStep>('input');
  const [generatedKeys, setGeneratedKeys] = useState<{ publicKey: string; privateKey: string } | null>(null);
  const [ipfsHash, setIpfsHash] = useState<string>('');
  const [tokenId, setTokenId] = useState<number | null>(null);
  const [error, setError] = useState<string>('');

  /**
   * Generate a new keypair for the satellite
   * 
   * HOW THIS WORKS:
   * - ethers.Wallet.createRandom() generates a new private key
   * - The public key is derived mathematically from the private key
   * - This keypair will be used to sign telemetry data
   * 
   * SECURITY NOTE:
   * In production, the private key should be stored securely
   * (e.g., in a hardware security module on the satellite)
   */
  const generateKeypair = async (): Promise<{ publicKey: string; privateKey: string }> => {
    // Create a new random wallet (this generates a keypair)
    const wallet = ethers.Wallet.createRandom();
    
    return {
      publicKey: wallet.publicKey,      // Safe to share and store on-chain
      privateKey: wallet.privateKey,    // KEEP SECRET! Used to sign telemetry
    };
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !signer || !address) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your MetaMask wallet first",
        variant: "destructive",
      });
      return;
    }

    try {
      // Step 1: Generate keypair
      setStep('generating');
      const keys = await generateKeypair();
      setGeneratedKeys(keys);
      
      // Step 2: Upload metadata to IPFS
      setStep('uploading');
      const metadata = createSatelliteMetadata(
        noradId,
        name,
        keys.publicKey,
        address,
        { orbitType, operator }
      );
      const cid = await uploadToIPFS(metadata);
      setIpfsHash(cid);
      
      // Step 3: Call smart contract
      setStep('signing');
      
      // Create contract instance
      const contract = new ethers.Contract(
        CONTRACT_ADDRESSES.SATELLITE_REGISTRY,
        SATELLITE_REGISTRY_ABI,
        signer
      );
      
      // Convert public key to bytes
      const publicKeyBytes = ethers.getBytes(keys.publicKey);
      
      // Call registerSatellite function
      const tx = await contract.registerSatellite(
        noradId,
        name,
        publicKeyBytes,
        cid
      );
      
      // Step 4: Wait for confirmation
      setStep('confirming');
      const receipt = await tx.wait();
      
      // Parse event to get token ID
      const event = receipt.logs.find((log: ethers.Log) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'SatelliteRegistered';
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsed = contract.interface.parseLog(event);
        const newTokenId = Number(parsed?.args.tokenId);
        setTokenId(newTokenId);
        onSuccess?.(newTokenId);
      }
      
      setStep('success');
      
      toast({
        title: "Satellite Registered! 🛰️",
        description: `${name} has been registered with DID #${tokenId}`,
      });
      
    } catch (err: unknown) {
      console.error('Registration error:', err);
      setError(err instanceof Error ? err.message : 'Registration failed');
      setStep('error');
      
      toast({
        title: "Registration Failed",
        description: err instanceof Error ? err.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  /**
   * Reset form to start over
   */
  const handleReset = () => {
    setStep('input');
    setNoradId('');
    setName('');
    setOrbitType('');
    setOperator('');
    setGeneratedKeys(null);
    setIpfsHash('');
    setTokenId(null);
    setError('');
  };

  // Render step indicator
  const renderStepIndicator = () => {
    const steps = [
      { id: 'input', label: 'Input' },
      { id: 'generating', label: 'Keys' },
      { id: 'uploading', label: 'IPFS' },
      { id: 'signing', label: 'Sign' },
      { id: 'confirming', label: 'Confirm' },
    ];
    
    const currentIndex = steps.findIndex(s => s.id === step);
    
    return (
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              transition-colors duration-300
              ${i < currentIndex ? 'bg-success text-success-foreground' : ''}
              ${i === currentIndex ? 'bg-primary text-primary-foreground animate-pulse' : ''}
              ${i > currentIndex ? 'bg-muted text-muted-foreground' : ''}
            `}>
              {i < currentIndex ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-8 h-0.5 mx-1 ${
                i < currentIndex ? 'bg-success' : 'bg-muted'
              }`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  // Render based on current step
  if (step === 'success') {
    return (
      <Card className="space-card border-success/50 glow-success">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-success/20">
            <CheckCircle2 className="h-12 w-12 text-success" />
          </div>
          <h3 className="text-2xl font-bold">Registration Complete!</h3>
          <p className="text-muted-foreground">
            Your satellite <span className="text-primary font-medium">{name}</span> has been registered.
          </p>
          
          <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Token ID:</span>
              <span className="font-mono">#{tokenId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground"><Explain term="IPFS" /> CID:</span>
              <span className="font-mono text-xs">{ipfsHash.slice(0, 20)}...</span>
            </div>
          </div>
          
          {/* Show generated private key with warning */}
          {generatedKeys && (
            <div className="bg-accent/10 border border-accent/50 rounded-lg p-4 text-left">
              <div className="flex items-center gap-2 text-accent mb-2">
                <Key className="h-4 w-4" />
                <span className="font-medium">⚠️ Save This Private Key!</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                This key is needed to sign telemetry data. Store it securely!
              </p>
              <code className="block text-xs bg-background/50 p-2 rounded break-all">
                {generatedKeys.privateKey}
              </code>
            </div>
          )}
          
          <Button onClick={handleReset} className="w-full">
            Register Another Satellite
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (step === 'error') {
    return (
      <Card className="space-card border-destructive/50 glow-error">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-destructive/20">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          <h3 className="text-xl font-bold">Registration Failed</h3>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={handleReset} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="space-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-primary" />
          Register Satellite
        </CardTitle>
        <CardDescription>
          Create a decentralized identity (<Explain term="DID" />) for your satellite
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {step !== 'input' && renderStepIndicator()}
        
        {step !== 'input' ? (
          // Processing state
          <div className="text-center py-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
            <p className="text-lg">
              {step === 'generating' && 'Generating cryptographic keypair...'}
              {step === 'uploading' && 'Uploading metadata to IPFS...'}
              {step === 'signing' && 'Please sign the transaction in MetaMask...'}
              {step === 'confirming' && 'Waiting for blockchain confirmation...'}
            </p>
            <p className="text-sm text-muted-foreground">
              {step === 'signing' && 'Check your MetaMask extension'}
              {step === 'confirming' && 'This may take 15-30 seconds'}
            </p>
          </div>
        ) : (
          // Input form
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* NORAD ID */}
            <div className="space-y-2">
              <Label htmlFor="noradId">
                <Explain term="NORAD_ID" /> *
              </Label>
              <Input
                id="noradId"
                placeholder="e.g., 25544 (ISS)"
                value={noradId}
                onChange={(e) => setNoradId(e.target.value)}
                required
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                The official catalog number from NORAD
              </p>
            </div>
            
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Satellite Name *</Label>
              <Input
                id="name"
                placeholder="e.g., International Space Station"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            
            {/* Orbit Type */}
            <div className="space-y-2">
              <Label htmlFor="orbitType">Orbit Type</Label>
              <Select value={orbitType} onValueChange={setOrbitType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select orbit type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LEO">LEO (Low Earth Orbit)</SelectItem>
                  <SelectItem value="MEO">MEO (Medium Earth Orbit)</SelectItem>
                  <SelectItem value="GEO">GEO (Geostationary)</SelectItem>
                  <SelectItem value="HEO">HEO (Highly Elliptical)</SelectItem>
                  <SelectItem value="SSO">SSO (Sun-Synchronous)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Operator */}
            <div className="space-y-2">
              <Label htmlFor="operator">Operator</Label>
              <Input
                id="operator"
                placeholder="e.g., NASA, SpaceX, ESA"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
              />
            </div>
            
            {/* Submit button */}
            <Button 
              type="submit" 
              className="w-full"
              disabled={!isConnected || !noradId || !name}
            >
              <Upload className="mr-2 h-4 w-4" />
              Register Satellite
            </Button>
            
            {!isConnected && (
              <p className="text-sm text-center text-muted-foreground">
                Connect your wallet to register satellites
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
