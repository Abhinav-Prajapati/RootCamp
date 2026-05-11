import { Terminal, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from 'react-router-dom';
import { Navbar } from "@/components/navbar";

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans flex flex-col">
      <Navbar />

      <div className="p-8 max-w-6xl mx-auto space-y-8 w-full flex-1">
        {/* Page Header */}
        <div className="border-b border-blue-500/20 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-100">
            Admin Hub
          </h1>
          <p className="text-gray-400 mt-2 text-sm">System administration and content management.</p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          <Link to="/admin-dashboard/courses" className="block group">
            <Card className="bg-[#0a0f1c] border-blue-500/20 group-hover:border-blue-500/50 transition-all duration-300 h-full group-hover:-translate-y-1">
              <CardHeader>
                <div className="p-3 bg-blue-500/10 rounded-lg w-fit group-hover:bg-blue-500/20 transition-colors mb-4">
                  <Terminal className="w-6 h-6 text-blue-400" />
                </div>
                <CardTitle className="text-xl text-gray-100 group-hover:text-blue-400 transition-colors">Module Editor</CardTitle>
                <CardDescription className="text-gray-400 mt-2">
                  Create, edit, and publish interactive Linux missions and curriculum.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/admin-dashboard/terminal" className="block group">
            <Card className="bg-[#0a0f1c] border-blue-500/20 group-hover:border-blue-500/50 transition-all duration-300 h-full group-hover:-translate-y-1">
              <CardHeader>
                <div className="p-3 bg-blue-500/10 rounded-lg w-fit group-hover:bg-blue-500/20 transition-colors mb-4">
                  <Terminal className="w-6 h-6 text-blue-400" />
                </div>
                <CardTitle className="text-xl text-gray-100 group-hover:text-blue-400 transition-colors">Terminal Manager</CardTitle>
                <CardDescription className="text-gray-400 mt-2">
                  Direct access to the Root Terminal. Manage emulator snapshots and telemetry.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Card className="bg-[#0a0f1c]/50 border-gray-800 opacity-60 cursor-not-allowed h-full">
            <CardHeader>
              <div className="p-3 bg-gray-800 rounded-lg w-fit mb-4">
                <Activity className="w-6 h-6 text-gray-500" />
              </div>
              <CardTitle className="text-xl text-gray-500">System Analytics</CardTitle>
              <CardDescription className="text-gray-600 mt-2">
                View platform usage, completion rates, and active sessions. (Coming Soon)
              </CardDescription>
            </CardHeader>
          </Card>

        </div>
      </div>
    </div>
  );
}