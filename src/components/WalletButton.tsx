/**
 * WALLET CONNECT BUTTON
 * =====================
 * 
 * This component handles the MetaMask connection UI.
 * It shows different states:
 * - Not connected: "Connect Wallet" button
 * - Connecting: Loading spinner
 * - Wrong network: "Switch Network" button
 * - Connected: Address + balance display
 */

import { Wallet, ExternalLink, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/hooks/useWallet';
import { NETWORK_CONFIG } from '@/lib/contracts';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function WalletButton() {
  const {
    isConnected,
    isConnecting,
    address,
    shortAddress,
    balance,
    isCorrectNetwork,
    connect,
    disconnect,
    switchNetwork,
    error,
  } = useWallet();

  // Not connected state
  if (!isConnected) {
    return (
      <div className="flex flex-col items-end gap-2">
        <Button
          onClick={connect}
          disabled={isConnecting}
          className="bg-primary text-primary-foreground hover:bg-primary/90 glow-border"
        >
          {isConnecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Wallet className="mr-2 h-4 w-4" />
              Connect Wallet
            </>
          )}
        </Button>
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
      </div>
    );
  }

  // Wrong network state
  if (!isCorrectNetwork) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-accent">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm">Wrong Network</span>
        </div>
        <Button
          onClick={switchNetwork}
          variant="outline"
          className="border-accent text-accent hover:bg-accent/10"
        >
          Switch to {NETWORK_CONFIG.chainName}
        </Button>
      </div>
    );
  }

  // Connected state
  return (
    <div className="flex items-center gap-4">
      {/* Balance display */}
      <div className="text-right hidden sm:block">
        <p className="text-xs text-muted-foreground">Balance</p>
        <p className="text-sm font-mono text-foreground">
          {balance} MATIC
        </p>
      </div>

      {/* Address button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            className="border-primary/50 hover:bg-primary/10"
            onClick={() => {
              // Copy address to clipboard
              if (address) {
                navigator.clipboard.writeText(address);
              }
            }}
          >
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
              <span className="font-mono">{shortAddress}</span>
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Click to copy address</p>
        </TooltipContent>
      </Tooltip>

      {/* View on explorer */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-primary"
            onClick={() => {
              window.open(
                `${NETWORK_CONFIG.blockExplorer}/address/${address}`,
                '_blank'
              );
            }}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>View on Explorer</p>
        </TooltipContent>
      </Tooltip>

      {/* Disconnect */}
      <Button
        variant="ghost"
        size="sm"
        onClick={disconnect}
        className="text-muted-foreground hover:text-destructive"
      >
        Disconnect
      </Button>
    </div>
  );
}
