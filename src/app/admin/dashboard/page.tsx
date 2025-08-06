"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AdminDashboard = () => {
  const [turnos, setTurnos] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [nuevoPaciente, setNuevoPaciente] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    edad: "",
    email: "",
    celular: "",
  });

  const [nuevoMedico, setNuevoMedico] = useState({
    nombre: "",
    contraseña: "",
    dni: "",
    email: "",
    celular: "",
    especialidad_id: "",
  });

  const [especialidades, setEspecialidades] = useState<any[]>([]);
  const [medicos, setMedicos] = useState<any[]>([]);
  const [turnoPacienteDNI, setTurnoPacienteDNI] = useState("");
  const [turnoPacienteData, setTurnoPacienteData] = useState<any>(null);
  const [turnoMedico, setTurnoMedico] = useState("");
  const [turnoFechaHora, setTurnoFechaHora] = useState("");
  const [modalPacienteNoEncontrado, setModalPacienteNoEncontrado] = useState(false);
  const [abrirModalNuevoPaciente, setAbrirModalNuevoPaciente] = useState(false);
  const [abrirModalNuevoMedico, setAbrirModalNuevoMedico] = useState(false);
  const [abrirModalNuevoTurno, setAbrirModalNuevoTurno] = useState(false);

  const fetchTurnos = async () => {
    const { data, error } = await supabase
      .from("turnos")
      .select(`
        id,
        fecha_hora,
        estado_id,
        pacientes (
          nombre,
          apellido
        ),
        medicos (
          usuario_id,
          usuarios (
            nombre
          )
        )
      `);

    if (error) {
      setError("No se pudieron cargar los turnos.");
      console.error(error.message);
    } else {
      setTurnos(data || []);
    }
  };

  useEffect(() => {
    fetchTurnos();

    const fetchEspecialidades = async () => {
      const { data } = await supabase.from("especialidades").select("id, nombre");
      setEspecialidades(data || []);
    };

    const fetchMedicos = async () => {
      const { data } = await supabase
        .from("medicos")
        .select("id, usuario_id, usuarios ( nombre )");
      setMedicos(data || []);
    };

    fetchEspecialidades();
    fetchMedicos();
  }, []);

  const handleCancelar = async (id: number) => {
    const { error } = await supabase.from("turnos").delete().eq("id", id);
    if (!error) {
      setTurnos(turnos.filter((t) => t.id !== id));
    }
  };

  const handleNuevoPaciente = async () => {
    const { error } = await supabase.from("pacientes").insert([nuevoPaciente]);
    if (error) console.error("Error agregando paciente", error.message);
    else {
      setNuevoPaciente({ nombre: "", apellido: "", dni: "", edad: "", email: "", celular: "" });
      setAbrirModalNuevoPaciente(false);
    }
  };

  const handleNuevoMedico = async () => {
    const { data: usuarioExistente } = await supabase
      .from("usuarios")
      .select("id")
      .eq("dni", nuevoMedico.dni)
      .single();

    if (usuarioExistente) return alert("Ya existe un usuario con ese DNI");

    const { data: nuevoUsuario, error: errorUsuario } = await supabase
      .from("usuarios")
      .insert([{
        nombre: nuevoMedico.nombre,
        contraseña: nuevoMedico.contraseña,
        dni: nuevoMedico.dni,
        email: nuevoMedico.email,
        celular: nuevoMedico.celular,
        rol_id: 2,
      }])
      .select()
      .single();

    if (errorUsuario) return console.error("Error creando usuario", errorUsuario.message);

    const { error: errorMedico } = await supabase
      .from("medicos")
      .insert([{ usuario_id: nuevoUsuario.id, especialidad_id: nuevoMedico.especialidad_id }]);

    if (errorMedico) console.error("Error agregando médico", errorMedico.message);
    else {
      setNuevoMedico({ nombre: "", contraseña: "", dni: "", email: "", celular: "", especialidad_id: "" });
      setAbrirModalNuevoMedico(false);
    }
  };

  const handleBuscarPaciente = async () => {
    const { data, error } = await supabase
      .from("pacientes")
      .select("id, nombre, apellido")
      .eq("dni", turnoPacienteDNI)
      .single();

    if (!data || error) {
      setModalPacienteNoEncontrado(true);
    } else {
      setTurnoPacienteData(data);
    }
  };

  const handleCrearTurno = async () => {
    if (!turnoPacienteData || !turnoMedico || !turnoFechaHora) return;

    const { error } = await supabase.from("turnos").insert({
      paciente_id: turnoPacienteData.id,
      medico_id: turnoMedico,
      fecha_hora: turnoFechaHora,
      estado_id: 1,
    });

    if (error) console.error("Error creando turno", error.message);
    else {
      setTurnoPacienteData(null);
      setTurnoPacienteDNI("");
      setTurnoMedico("");
      setTurnoFechaHora("");
      setAbrirModalNuevoTurno(false);
      fetchTurnos();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Panel de Administración</h1>
        <div className="space-x-2">

          <Dialog open={abrirModalNuevoPaciente} onOpenChange={setAbrirModalNuevoPaciente}>
            <DialogTrigger asChild>
              <Button>Agregar Paciente</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuevo Paciente</DialogTitle>
              </DialogHeader>
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); handleNuevoPaciente(); }}>
                {Object.keys(nuevoPaciente).map((field) => (
                  <div key={field}>
                    <Label>{field.toUpperCase()}</Label>
                    <Input
                      value={nuevoPaciente[field as keyof typeof nuevoPaciente]}
                      onChange={(e) =>
                        setNuevoPaciente((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                    />
                  </div>
                ))}
                <Button type="submit" className="mt-2 w-full">Guardar Paciente</Button>
              </form>
            </DialogContent>
          </Dialog>

          {/* Modal Agregar Médico */}
          <Dialog open={abrirModalNuevoMedico} onOpenChange={setAbrirModalNuevoMedico}>
            <DialogTrigger asChild>
              <Button>Agregar Médico</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuevo Médico</DialogTitle>
              </DialogHeader>
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); handleNuevoMedico(); }}>
  {Object.keys(nuevoMedico).filter(f => f !== "especialidad_id").map((field) => (
    <div key={field}>
      <Label>{field.toUpperCase()}</Label>
      <Input
        value={nuevoMedico[field as keyof typeof nuevoMedico]}
        onChange={(e) =>
          setNuevoMedico((prev) => ({ ...prev, [field]: e.target.value }))
        }
      />
    </div>
  ))}

  <div>
    <Label>Especialidad</Label>
    <Select
      value={nuevoMedico.especialidad_id}
      onValueChange={(value) =>
        setNuevoMedico((prev) => ({ ...prev, especialidad_id: value }))
      }
    >
      <SelectTrigger>
        <SelectValue placeholder="Seleccionar especialidad" />
      </SelectTrigger>
      <SelectContent>
        {especialidades.map((esp) => (
          <SelectItem key={esp.id} value={String(esp.id)}>
            {esp.nombre}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

  <Button type="submit" className="mt-2 w-full">Guardar Médico</Button>
</form>
            </DialogContent>
          </Dialog>

          {/* Modal Paciente no encontrado */}
          <Dialog open={modalPacienteNoEncontrado} onOpenChange={setModalPacienteNoEncontrado}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Paciente no encontrado</DialogTitle>
              </DialogHeader>
              <p>No existe un paciente con ese DNI.</p>
              <Button
                onClick={() => {
                  setNuevoPaciente((prev) => ({ ...prev, dni: turnoPacienteDNI }));
                  setModalPacienteNoEncontrado(false);
                  setAbrirModalNuevoPaciente(true);
                }}
              >
                Agregar Paciente
              </Button>
            </DialogContent>
          </Dialog>

          <Dialog
  open={abrirModalNuevoTurno}
  onOpenChange={(isOpen) => {
    setAbrirModalNuevoTurno(isOpen);
    if (!isOpen) {
      setTurnoPacienteData(null);
      setTurnoPacienteDNI("");
      setTurnoMedico("");
      setTurnoFechaHora("");
    }
  }}
>
  <DialogTrigger asChild>
    <Button>Crear Turno</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Nuevo Turno</DialogTitle>
    </DialogHeader>
    <div className="space-y-3">
      <Label>DNI del paciente</Label>
      <div className="flex gap-2">
        <Input value={turnoPacienteDNI} onChange={(e) => setTurnoPacienteDNI(e.target.value)} />
        <Button onClick={handleBuscarPaciente}>Buscar</Button>
      </div>
      {turnoPacienteData && (
        <>
          <p className="text-sm text-green-700">
            Paciente: {turnoPacienteData.nombre} {turnoPacienteData.apellido}
          </p>
          <Label>Médico</Label>
          <Select onValueChange={setTurnoMedico} value={turnoMedico}>
            <SelectTrigger><SelectValue placeholder="Seleccionar médico" /></SelectTrigger>
            <SelectContent>
              {medicos.map((m) => (
                <SelectItem key={m.id} value={String(m.id)}>
                  {m.usuarios?.nombre || ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Label>Fecha y Hora</Label>
          <Input
            type="datetime-local"
            value={turnoFechaHora}
            onChange={(e) => setTurnoFechaHora(e.target.value)}
          />

          <Button className="mt-2 w-full" onClick={handleCrearTurno}>Crear Turno</Button>
        </>
      )}
    </div>
      </DialogContent>
    </Dialog>

        </div>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      <ul className="space-y-4">
        {turnos.map((turno) => (
          <li key={turno.id} className="border p-4 rounded">
            <p><strong>Paciente:</strong> {turno.pacientes?.nombre} {turno.pacientes?.apellido}</p>
            <p><strong>Médico:</strong> {turno.medicos?.usuarios?.nombre}</p>
            <p><strong>Fecha:</strong> {new Date(turno.fecha_hora).toLocaleString()}</p>
            <div className="flex gap-2 mt-2">
              <Button variant="secondary">Editar</Button>
              <Button onClick={() => handleCancelar(turno.id)} variant="destructive">
                Cancelar
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminDashboard;
