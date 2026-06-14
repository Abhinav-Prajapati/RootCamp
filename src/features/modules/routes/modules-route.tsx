import { Navbar } from "@/components/navbar";
import { ModulesList } from "../list/components/modules-list";

export default function ModulesRoute() {
  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative">
      <Navbar />
      <main className="container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20">
        <ModulesList />
      </main>
    </div>
  );
}