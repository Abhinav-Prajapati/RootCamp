import { Navbar } from "@/components/navbar";
import { CourseEditorDashboard } from "@/features/modules";
import { twMerge } from "tailwind-merge";

export default function CourseEditorRoute() {
  return (
    <div
      className={twMerge([
        "min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300",
        "before:fixed before:inset-0 before:bg-noise before:z-[-1]",
        "after:bg-temper after:opacity-15 after:bg-contain after:fixed after:inset-0 after:blur-xl after:z-[-1]",
        "font-orbitron"
      ])}
    >
      <div className="before:fixed before:inset-x-0 before:top-0 before:h-80 before:bg-linear-to-b before:from-black/70 before:to-transparent before:z-[-1]">
        <Navbar />
        <main className="container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20">
          <CourseEditorDashboard />
        </main>
      </div>
    </div>
  );
}