/**
 * VERIFICATION RECORDS LIST
 * =========================
 * 
 * Displays a list of telemetry verification records.
 * Shows whether each submission was verified successfully.
 */

import { CheckCircle2, XCircle, ExternalLink, Clock, Database } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NETWORK_CONFIG } from '@/lib/contracts';
import { getIPFSUrl } from '@/lib/ipfs';

export interface VerificationRecord {
  recordId: number;
  satelliteId: number;
  satelliteName: string;
  dataHash: string;
  ipfsHash: string;
  timestamp: Date;
  verified: boolean;
  verifiedBy: string;
}

interface VerificationListProps {
  records: VerificationRecord[];
  isLoading?: boolean;
}

export function VerificationList({ records, isLoading }: VerificationListProps) {
  if (isLoading) {
    return (
      <Card className="space-card">
        <CardContent className="py-12 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
            <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
            <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (records.length === 0) {
    return (
      <Card className="space-card">
        <CardContent className="py-12 text-center">
          <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Verification Records</h3>
          <p className="text-muted-foreground text-sm">
            Submit telemetry data to see verification records here
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="space-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Verification Records
        </CardTitle>
        <CardDescription>
          On-chain telemetry verification history
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {records.map((record) => (
          <div 
            key={record.recordId}
            className={`
              p-4 rounded-lg border transition-all
              ${record.verified 
                ? 'border-success/30 bg-success/5 hover:border-success/50' 
                : 'border-destructive/30 bg-destructive/5 hover:border-destructive/50'}
            `}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {/* Verification icon */}
                <div className={`p-2 rounded-full ${
                  record.verified ? 'bg-success/20' : 'bg-destructive/20'
                }`}>
                  {record.verified ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{record.satelliteName}</span>
                    <Badge variant="outline" className="text-xs">
                      #{record.recordId}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {record.timestamp.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Status badge */}
              <Badge variant={record.verified ? 'default' : 'destructive'}>
                {record.verified ? 'Verified' : 'Failed'}
              </Badge>
            </div>
            
            {/* Details */}
            <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-muted-foreground">Data Hash:</span>
                <p className="font-mono truncate">{record.dataHash}</p>
              </div>
              <div>
                <span className="text-muted-foreground">IPFS:</span>
                <p className="font-mono truncate">{record.ipfsHash}</p>
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="mt-3 flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => window.open(getIPFSUrl(record.ipfsHash), '_blank')}
              >
                View on IPFS
                <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => window.open(
                  `${NETWORK_CONFIG.blockExplorer}/tx/${record.dataHash}`,
                  '_blank'
                )}
              >
                View Transaction
                <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
