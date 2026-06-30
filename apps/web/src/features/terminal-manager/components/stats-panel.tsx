import { Activity } from 'lucide-react';
import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type Stats } from '@/features/emulator/manager';

interface StatsPanelProps {
  stats: Stats | null;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => (
  <Card className="bg-background/40 backdrop-blur-md border-border/40">
    <CardHeader className="pb-3">
      <CardTitle className="text-sm font-semibold flex items-center gap-2 text-primary uppercase tracking-widest">
        <Activity className="w-4 h-4" />
        Telemetry
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="space-y-2 font-mono text-sm">
        <div className="flex justify-between items-center rounded-md bg-muted/40 px-3 py-2 border border-border/20">
          <span className="text-muted-foreground text-xs uppercase">Uptime</span>
          <span className="text-foreground">{stats?.running_time || '0s'}</span>
        </div>
        <div className="flex justify-between items-center rounded-md bg-muted/40 px-3 py-2 border border-border/20">
          <span className="text-muted-foreground text-xs uppercase">Speed</span>
          <span className="text-primary font-medium">{stats?.speed || '0.0'} mIPS</span>
        </div>
        <div className="flex justify-between items-center rounded-md bg-muted/40 px-3 py-2 border border-border/20">
          <span className="text-muted-foreground text-xs uppercase">Avg Speed</span>
          <span className="text-foreground">{stats?.avg_speed || '0.0'} mIPS</span>
        </div>
      </div>
    </CardContent>
  </Card>
);
