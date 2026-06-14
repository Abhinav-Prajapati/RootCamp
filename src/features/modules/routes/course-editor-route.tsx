import { useParams } from "react-router-dom";

import { Navbar } from "@/components/navbar";
import { CourseEditorDashboard } from "@/features/modules";

export default function CourseEditorRoute() {
  const { slug } = useParams();
  const isEditing = !!slug;

  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative">
      <div className="relative z-[2] flex flex-col flex-1">
        {!isEditing && <Navbar />}
        <main className={isEditing ? "flex-1 w-full px-2 pb-20 pt-8" : "container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20"}>
          <CourseEditorDashboard />
        </main>
      </div>
    </div>
  );
}