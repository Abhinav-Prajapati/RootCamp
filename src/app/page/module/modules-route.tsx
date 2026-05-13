import { Navbar } from "@/components/navbar";
import { ModulesList } from "@/features/modules";

export default function ModulesRoute() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />
      <main className="flex-1">
        <ModulesList />
      </main>
    </div>
  );
}