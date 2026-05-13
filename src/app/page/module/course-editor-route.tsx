import { Navbar } from "@/components/navbar";
import { CourseEditorDashboard } from "@/features/modules";

export default function CourseEditorRoute() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />
      <main className="flex-1">
        <CourseEditorDashboard />
      </main>
    </div>
  );
}