"use client"

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/server';

const MedicoDashboard = ({ medicoId }: { medicoId: number }) => {
  const [turnos, setTurnos] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  console.log("🔍 medicoId recibido en el componente:", medicoId);

  useEffect(() => {
    const fetchTurnos = async () => {
      console.log("📡 Ejecutando fetchTurnos con medicoId:", medicoId);

      if (!medicoId) {
        console.warn("⚠️ medicoId está indefinido. Cancelando consulta.");
        setError("No se recibió el ID del médico.");
        return;
      }

      const { data, error } = await supabase
        .from("turnos")
        .select(
          `
          id,
          fecha_hora,
          estado_id,
          pacientes (
            nombre,
            apellido
          )
        `
        )
        .eq("medico_id", medicoId);

      if (error) {
        console.error("❌ Error al consultar turnos:", error.message);
        setError("Hubo un error al cargar los turnos.");
      } else {
        console.log("✅ Turnos obtenidos:", data);
        setTurnos(data || []);
      }
    };

    fetchTurnos();
  }, [medicoId]);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Turnos asignados</h1>
      {error && <p className="text-red-500">{error}</p>}
      <ul className="space-y-2">
        {turnos.map((turno: any) => (
          <li key={turno.id} className="border p-2 rounded">
            <p>
              <strong>Paciente:</strong>{" "}
              {turno.pacientes?.nombre}
            </p>
            <p>
              <strong>Fecha:</strong>{" "}
              {new Date(turno.fecha_hora).toLocaleString()}
            </p>
            <p>
              <strong>Estado ID:</strong> {turno.estado_id}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MedicoDashboard;