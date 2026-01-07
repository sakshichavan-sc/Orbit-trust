/**
 * SATELLITE CARD COMPONENT
 * ========================
 * 
 * Displays a satellite's identity information in a card format.
 * Shows status, NORAD ID, owner, and verification state.
 */

import { Satellite, ExternalLink, Shield, ShieldOff, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NETWORK_CONFIG } from '@/lib/contracts';
import { Explain } from '@/components/ExplanationTooltip';

export interface SatelliteData {
  tokenId: number;
  noradId: string;
  name: string;
  owner: string;
  publicKey: string;
  ipfsHash: string;
  registeredAt: Date;
  isActive: boolean;
}

interface SatelliteCardProps {
  satellite: SatelliteData;
  onViewDetails?: (satellite: SatelliteData) => void;
  onRevoke?: (satellite: SatelliteData) => void;
  isOwner?: boolean;
}

export function SatelliteCard({ 
  satellite, 
  onViewDetails, 
  onRevoke,
  isOwner = false 
}: SatelliteCardProps) {
  const shortOwner = `${satellite.owner.slice(0, 6)}...${satellite.owner.slice(-4)}`;
  const shortPublicKey = `${satellite.publicKey.slice(0, 10)}...${satellite.publicKey.slice(-8)}`;
  
  return (
    <Card className={`space-card border-border/50 transition-all duration-300 hover:border-primary/50 ${
      satellite.isActive ? 'glow-border' : 'glow-error opacity-75'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Satellite icon with status indicator */}
            <div className={`relative p-3 rounded-lg ${
              satellite.isActive ? 'bg-primary/20' : 'bg-destructive/20'
            }`}>
              <Satellite className={`h-6 w-6 ${
                satellite.isActive ? 'text-primary' : 'text-destructive'
              }`} />
              {satellite.isActive && (
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-success animate-pulse" />
              )}
            </div>
            
            <div>
              <CardTitle className="text-lg">{satellite.name}</CardTitle>
              <p className="text-sm text-muted-foreground font-mono">
                <Explain term="NORAD_ID" />: {satellite.noradId}
              </p>
            </div>
          </div>
          
          {/* Status badge */}
          <Badge variant={satellite.isActive ? 'default' : 'destructive'}>
            {satellite.isActive ? (
              <><Shield className="h-3 w-3 mr-1" /> Active</>
            ) : (
              <><ShieldOff className="h-3 w-3 mr-1" /> Revoked</>
            )}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Token ID */}
        <div className="flex justify-between items-center py-2 border-b border-border/50">
          <span className="text-sm text-muted-foreground">Token ID</span>
          <span className="font-mono text-sm">#{satellite.tokenId}</span>
        </div>
        
        {/* Owner */}
        <div className="flex justify-between items-center py-2 border-b border-border/50">
          <span className="text-sm text-muted-foreground">Owner</span>
          <a 
            href={`${NETWORK_CONFIG.blockExplorer}/address/${satellite.owner}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-sm text-primary hover:underline flex items-center gap-1"
          >
            {shortOwner}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        
        {/* Public Key */}
        <div className="flex justify-between items-center py-2 border-b border-border/50">
          <span className="text-sm text-muted-foreground">
            <Explain term="PUBLIC_KEY" />
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {shortPublicKey}
          </span>
        </div>
        
        {/* Registration date */}
        <div className="flex justify-between items-center py-2">
          <span className="text-sm text-muted-foreground">Registered</span>
          <span className="text-sm flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground" />
            {satellite.registeredAt.toLocaleDateString()}
          </span>
        </div>
        
        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onViewDetails?.(satellite)}
          >
            View Details
          </Button>
          
          {isOwner && satellite.isActive && (
            <Button 
              variant="destructive" 
              onClick={() => onRevoke?.(satellite)}
            >
              Revoke
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
