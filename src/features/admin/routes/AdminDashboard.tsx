/**
 * @file AdminDashboard.tsx
 * @description Main dashboard for administrators providing quick access to module editing,
 * terminal management, and system analytics.
 */

import { Terminal, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from 'react-router-dom';
import { Navbar } from "@/components/navbar";

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />

      <div className="p-8 max-w-6xl mx-auto space-y-8 w-full flex-1">
        <div className="border-b border-border pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Admin Hub
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            System administration and content management.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link to="/admin-dashboard/courses" className="block group">
            <Card className="bg-card border-border hover:border-foreground/20 transition-all duration-200 h-full shadow-sm hover:shadow-md">
              <CardHeader>
                <div className="p-2.5 bg-muted rounded-md w-fit mb-4 border border-border">
                  <Terminal className="w-5 h-5 text-foreground" />
                </div>
                <CardTitle className="text-lg font-medium text-foreground">
                  Module Editor
                </CardTitle>
                <CardDescription className="text-muted-foreground mt-2 leading-relaxed">
                  Create, edit, and publish interactive Linux missions and curriculum.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/admin-dashboard/terminal" className="block group">
            <Card className="bg-card border-border hover:border-foreground/20 transition-all duration-200 h-full shadow-sm hover:shadow-md">
              <CardHeader>
                <div className="p-2.5 bg-muted rounded-md w-fit mb-4 border border-border">
                  <Terminal className="w-5 h-5 text-foreground" />
                </div>
                <CardTitle className="text-lg font-medium text-foreground">
                  Terminal Manager
                </CardTitle>
                <CardDescription className="text-muted-foreground mt-2 leading-relaxed">
                  Direct access to the Root Terminal. Manage emulator snapshots and telemetry.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Card className="bg-muted/50 border-border opacity-70 cursor-not-allowed h-full shadow-none">
            <CardHeader>
              <div className="p-2.5 bg-muted rounded-md w-fit mb-4 border border-border/50">
                <Activity className="w-5 h-5 text-muted-foreground" />
              </div>
              <CardTitle className="text-lg font-medium text-muted-foreground">
                System Analytics
              </CardTitle>
              <CardDescription className="text-muted-foreground mt-2 leading-relaxed">
                View platform usage, completion rates, and active sessions. (Coming Soon)
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}