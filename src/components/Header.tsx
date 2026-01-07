/**
 * HEADER COMPONENT
 * ================
 * 
 * The main header with logo, navigation, and wallet connection.
 */

import { BookOpen } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { WalletButton } from '@/components/WalletButton';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.png';

const navItems = [
  { path: '/', label: 'Dashboard' },
  { path: '/register', label: 'Register' },
  { path: '/verify', label: 'Verify' },
  { path: '/docs', label: 'Learn' },
];

export function Header() {
  const location = useLocation();
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <img 
            src={logo} 
            alt="ORBIT-ID Logo" 
            className="h-10 w-auto transition-transform group-hover:scale-105"
          />
        </Link>
        
        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path}>
              <Button
                variant={location.pathname === item.path ? 'secondary' : 'ghost'}
                size="sm"
                className={location.pathname === item.path ? 'bg-primary/10 text-primary' : ''}
              >
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>
        
        {/* Wallet */}
        <div className="flex items-center gap-4">
          <a 
            href="https://docs.polygon.technology/tools/wallets/metamask/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hidden sm:flex"
          >
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <BookOpen className="h-4 w-4 mr-1" />
              Docs
            </Button>
          </a>
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
