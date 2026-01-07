/**
 * EXPLANATION TOOLTIP
 * ===================
 * 
 * This component provides educational tooltips throughout the app.
 * It helps users understand blockchain/crypto concepts.
 * 
 * WHY THIS MATTERS:
 * - Many users are new to blockchain
 * - Understanding builds trust
 * - Education is part of decentralization
 */

import { HelpCircle } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface ExplanationTooltipProps {
  term: string;
  explanation: string;
  children?: React.ReactNode;
}

// Pre-defined explanations for common terms
export const EXPLANATIONS = {
  DID: "Decentralized Identifier - A unique ID that's not controlled by any single authority. Like a passport, but for the digital world.",
  
  NORAD_ID: "NORAD Catalog Number - A unique identifier assigned to every artificial satellite by the North American Aerospace Defense Command.",
  
  PUBLIC_KEY: "A cryptographic key that can be shared publicly. It's used to verify signatures and encrypt data. Only the matching private key can decrypt it.",
  
  PRIVATE_KEY: "A secret cryptographic key that must never be shared. It's used to sign messages and prove ownership. Your wallet keeps this safe.",
  
  SIGNATURE: "A cryptographic proof that a message came from a specific sender. It's created using a private key and can be verified using the public key.",
  
  IPFS: "InterPlanetary File System - A decentralized storage network. Files are addressed by their content, not location. Content can't be changed once uploaded.",
  
  CID: "Content Identifier - A unique hash that identifies content on IPFS. The same content always produces the same CID.",
  
  KECCAK256: "A cryptographic hash function used by Ethereum. It takes any input and produces a unique 32-byte output. Even a tiny change produces a completely different hash.",
  
  GAS: "The fee paid to process transactions on the blockchain. More complex operations cost more gas. Gas is paid in MATIC on Polygon.",
  
  TELEMETRY: "Data transmitted by a satellite about its position, velocity, temperature, and other operational parameters.",
  
  RLS: "Row Level Security - A database feature that restricts which rows a user can access based on their identity.",
  
  SMART_CONTRACT: "A program stored on the blockchain that automatically executes when conditions are met. Once deployed, it can't be changed.",
  
  WALLET: "A crypto wallet stores your private keys and lets you interact with blockchains. MetaMask is a popular browser wallet.",
  
  POLYGON: "A Layer 2 blockchain that runs on top of Ethereum. It's faster and cheaper while inheriting Ethereum's security.",
  
  ECDSA: "Elliptic Curve Digital Signature Algorithm - The cryptographic method used to create and verify signatures. Same as Bitcoin and Ethereum use.",
};

export function ExplanationTooltip({ 
  term, 
  explanation, 
  children 
}: ExplanationTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex items-center gap-1 cursor-help border-b border-dashed border-muted-foreground/50">
          {children || term}
          <HelpCircle className="h-3 w-3 text-muted-foreground" />
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        <p className="font-medium text-primary mb-1">{term}</p>
        <p className="text-sm text-muted-foreground">{explanation}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// Quick helper for common terms
export function Explain({ term }: { term: keyof typeof EXPLANATIONS }) {
  return (
    <ExplanationTooltip 
      term={term.replace(/_/g, ' ')} 
      explanation={EXPLANATIONS[term]}
    >
      {term.replace(/_/g, ' ')}
    </ExplanationTooltip>
  );
}
