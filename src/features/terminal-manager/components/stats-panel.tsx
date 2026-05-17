import React from 'react';
import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type Stats } from '@/lib/emulator-manager';
import { ObjectiveFrame } from '@/features/modules/lab/components/lab-frame';

interface StatsPanelProps {
  stats: Stats | null;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => (
  <ObjectiveFrame className="p-4 bg-background/50">
    <div className="flex flex-col h-full">
      <h3 className="text-sm font-semibold flex items-center gap-2 text-primary uppercase tracking-widest mb-4">
        <Activity className="w-4 h-4 text-primary" />
        Telemetry
      </h3>
      <div className="space-y-3 font-mono text-sm">
        <div className="flex justify-between items-center bg-black/20 px-3 py-2">
          <span className="text-muted-foreground text-xs uppercase">Uptime</span>
          <span className="text-foreground">{stats?.running_time || '0s'}</span>
        </div>
        <div className="flex justify-between items-center bg-black/20 px-3 py-2">
          <span className="text-muted-foreground text-xs uppercase">Speed</span>
          <span className="text-primary">{stats?.speed || '0.0'} mIPS</span>
        </div>
        <div className="flex justify-between items-center bg-black/20 px-3 py-2">
          <span className="text-muted-foreground text-xs uppercase">Avg Speed</span>
          <span className="text-foreground">{stats?.avg_speed || '0.0'} mIPS</span>
        </div>
      </div>
    </div>
  </ObjectiveFrame>
);
