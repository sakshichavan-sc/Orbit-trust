/**
 * STATS CARD COMPONENT
 * ====================
 * 
 * Displays a single statistic with icon and label.
 */

import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

export function StatsCard({ icon: Icon, label, value, trend, variant = 'default' }: StatsCardProps) {
  const variantStyles = {
    default: 'border-border/50',
    primary: 'border-primary/30 bg-primary/5',
    success: 'border-success/30 bg-success/5',
    warning: 'border-accent/30 bg-accent/5',
  };
  
  const iconStyles = {
    default: 'text-muted-foreground bg-muted',
    primary: 'text-primary bg-primary/20',
    success: 'text-success bg-success/20',
    warning: 'text-accent bg-accent/20',
  };
  
  return (
    <Card className={`space-card ${variantStyles[variant]}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className={`p-3 rounded-lg ${iconStyles[variant]}`}>
            <Icon className="h-5 w-5" />
          </div>
          
          {trend && (
            <span className={`text-xs font-medium ${
              trend.value >= 0 ? 'text-success' : 'text-destructive'
            }`}>
              {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
            </span>
          )}
        </div>
        
        <div className="mt-4">
          <p className="text-3xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground mt-1">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
