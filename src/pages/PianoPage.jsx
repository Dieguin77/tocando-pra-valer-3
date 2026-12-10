import VirtualPiano from "../components/VirtualPiano";
import PageTitle from "../components/ui/PageTitle";

export default function PianoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageTitle titulo="Piano virtual">
        No teclado do computador: A, S, D, F, G, H, J, K nas teclas brancas e W, E, T, Y, U nas pretas.
      </PageTitle>
      <VirtualPiano />
    </div>
  );
}
