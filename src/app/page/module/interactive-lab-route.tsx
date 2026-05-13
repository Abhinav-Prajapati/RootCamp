import { useParams, Navigate } from 'react-router-dom';
import { InteractiveLab } from "@/features/modules";

export default function InteractiveLabRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/modules" replace />;
  }

  return <InteractiveLab slug={slug} />;
}