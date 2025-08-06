"use client"

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/utils/supabase/server";
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const [usuario, setUsuario] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', usuario)
      .single();

    if (error || !data) {
      console.error('Usuario no encontrado');
      setLoginSuccess(false);
      setModalMessage("Credenciales incorrectas");
      setModalOpen(true);
      return;
    }

    if (data.contraseña !== contraseña) {
      console.error('Contraseña incorrecta');
      setLoginSuccess(false);
      setModalMessage("Credenciales incorrectas");
      setModalOpen(true);
      return;
    }

    const rolId = Number(data.rol_id);
    console.log("Usuario logueado:", data);

    if (rolId === 1) {
      setLoginSuccess(true);
      setModalMessage("Login exitoso");
      setModalOpen(true);
      router.push("/admin/dashboard");
    } else if (rolId === 2) {
      const { data: medicoData, error: medicoError } = await supabase
        .from("medicos")
        .select("id")
        .eq("usuario_id", data.id)
        .single();

      if (medicoError || !medicoData) {
        console.error("No se encontró el médico vinculado");
        setLoginSuccess(false);
        setModalMessage("No se encontró el médico vinculado");
        setModalOpen(true);
        return;
      }

      const medicoId = medicoData.id;
      setLoginSuccess(true);
      setModalMessage("Login exitoso");
      setModalOpen(true);
      router.push(`/medico/dashboard?medicoId=${medicoId}`);
    } else {
      console.error("Rol desconocido:", rolId);
      setLoginSuccess(false);
      setModalMessage("Rol desconocido");
      setModalOpen(true);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <form onSubmit={handleSubmit} className="space-y-4 w-80">
        <h1 className="text-xl font-bold text-center">Login</h1>
        <Input 
          type="text"
          placeholder="Usuario"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
        <Input 
          type="password"
          placeholder="Contraseña"
          value={contraseña}
          onChange={(e) => setContraseña(e.target.value)}
        />
        <Button type="submit" className="w-full">Ingresar</Button>
      </form>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className={loginSuccess ? 'bg-green-100' : 'bg-red-100'}>
          <DialogTitle className={loginSuccess ? 'text-green-800' : 'text-red-800'}>
            {modalMessage}
          </DialogTitle>
        </DialogContent>
      </Dialog>
    </div>
  );
}
