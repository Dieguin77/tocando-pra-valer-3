import { useEffect, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { initEmailJS } from "./services/emailService";
import Layout from "./components/layout/Layout";
import Button from "./components/ui/Button";
import AdminGate from "./components/AdminGate";

// Cada página vira um pedaço separado do build, carregado sob demanda
const Home = lazy(() => import("./pages/Home"));
const Songs = lazy(() => import("./pages/Songs"));
const Song = lazy(() => import("./pages/Song"));
const AdminMusic = lazy(() => import("./pages/AdminMusic"));
const UploadPage = lazy(() => import("./pages/UploadPage"));
const AdminReviewCifras = lazy(() => import("./pages/AdminReviewCifras"));
const GlobalSearch = lazy(() => import("./pages/GlobalSearch"));
const PianoPage = lazy(() => import("./pages/PianoPage"));
const ToolsPage = lazy(() => import("./pages/ToolsPage"));

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
    <h1 className="text-3xl font-bold">Página não encontrada</h1>
    <p className="max-w-xs text-suave">Essa nota saiu do pentagrama.</p>
    <Button to="/">Voltar para o início</Button>
  </div>
);

export default function App() {
  useEffect(() => {
    initEmailJS();
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/musicas" element={<Songs />} />
        <Route path="/musica/:id" element={<Song />} />
        <Route path="/ferramentas" element={<ToolsPage />} />
        <Route path="/piano" element={<PianoPage />} />
        <Route path="/busca-global" element={<GlobalSearch />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/admin/musicas" element={<AdminGate><AdminMusic /></AdminGate>} />
        <Route path="/admin/revisar-cifras" element={<AdminGate><AdminReviewCifras /></AdminGate>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
