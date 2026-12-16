import { useEffect, useState } from "react";
import { ACTIVE_BACKEND, BACKENDS, buscarCifrasPublicadas, getCifrasPublicadas } from "../services/cifrasService";

const NO_BANCO = ACTIVE_BACKEND === BACKENDS.SUPABASE;

// Cifras da comunidade já aprovadas. Com Supabase chegam depois da primeira tela, e "carregando" avisa isso
export function useCifrasPublicadas() {
  const [estado, setEstado] = useState(() => ({
    cifras: NO_BANCO ? [] : getCifrasPublicadas(),
    carregando: NO_BANCO,
  }));

  useEffect(() => {
    if (!NO_BANCO) return undefined;

    let ativo = true;
    buscarCifrasPublicadas().then((cifras) => {
      if (ativo) setEstado({ cifras, carregando: false });
    });
    return () => {
      ativo = false;
    };
  }, []);

  return estado;
}
