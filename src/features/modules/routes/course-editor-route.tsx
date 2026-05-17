import { Navbar } from "@/components/navbar";
import { CourseEditorDashboard } from "@/features/modules";

export default function CourseEditorRoute() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />
      <main className="container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20">
        <CourseEditorDashboard />
      </main>
    </div>
  );
}