import UploadCifra from '../components/UploadCifra';
import PageTitle from '../components/ui/PageTitle';

const EXEMPLO = `[Verso 1]
C      F
Aleluia, aleluia
Am     G
Que reina em meu coração

[Refrão]
C           F
Você é santo, você é digno`;

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle titulo="Envie uma cifra">
        Tem uma cifra que gostaria de ver no Tocando Pra Valer? Mande para a gente.
      </PageTitle>

      <UploadCifra />

      <section className="mt-10 border-t border-linha pt-8">
        <h2 className="text-xl font-semibold">Como escrever a cifra</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-suave">
          <li>Acordes na linha de cima da letra, ou entre colchetes.</li>
          <li>Marque as partes, como Verso e Refrão.</li>
          <li>Confira antes de enviar e não copie sem permissão.</li>
        </ul>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-faixa p-4 font-mono text-sm">{EXEMPLO}</pre>
        <p className="mt-6 text-sm text-suave">
          Ao enviar, você confirma que a cifra é uma interpretação original ou baseada em fontes públicas.
        </p>
      </section>
    </div>
  );
}
