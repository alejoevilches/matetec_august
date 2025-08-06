"use client";

import { useSearchParams } from "next/navigation";
import MedicoDashboard from "@/components/MedicoDashboard";

export default function Page() {
  const searchParams = useSearchParams();
  const medicoIdParam = searchParams.get("medicoId");

  // Convertimos a número
  const medicoId = medicoIdParam ? parseInt(medicoIdParam, 10) : null;

  if (!medicoId) return <p>Medico ID no proporcionado</p>;

  return <MedicoDashboard medicoId={medicoId} />;
}