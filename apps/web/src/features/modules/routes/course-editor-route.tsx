import { useEffect } from "react";
import { useParams } from "react-router-dom";

import { Navbar } from "@/components/navbar";
import { DotPattern } from "@/components/ui/dot-pattern";
import { CourseEditorDashboard } from "@/features/modules";
import { useAnalytics } from "@/hooks/use-analytics";

export default function CourseEditorRoute() {
  const { slug } = useParams();
  const isEditing = !!slug;
  const { track } = useAnalytics();

  useEffect(() => {
    track('module_editor_opened', {
      mode: isEditing ? 'edit' : 'create',
      module_slug: slug ?? null,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative">
      <DotPattern
        className="fixed inset-0 z-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
        width={24}
        height={24}
        cr={0.8}
      />

      {/* Top gradient fade */}
      <div className="fixed inset-x-0 top-0 h-60 bg-gradient-to-b from-background via-background/60 to-transparent z-[1] pointer-events-none" />

      <div className="relative z-[2] flex flex-col flex-1">
        {!isEditing && <Navbar />}
        <main className={isEditing ? "flex-1 w-full" : "container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20"}>
          <CourseEditorDashboard />
        </main>
      </div>
    </div>
  );
}