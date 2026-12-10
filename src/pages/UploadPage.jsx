import { Link } from 'react-router-dom';
import UploadCifra from '../components/UploadCifra';
import { Music, BookOpen, Pencil, Target, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Header Simples */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 transition-colors mb-6">
            <ArrowLeft size={18} className="mr-2" />
            Voltar ao início
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Music size={24} className="text-blue-500" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Envie uma cifra</h1>
          </div>
          <p className="text-lg text-gray-600">
            Tem uma cifra que gostaria de ver no Tocando Pra Valer? Mande para a gente.
          </p>
        </div>
      </div>

      {/* Container Principal */}
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <UploadCifra />

        {/* Guia de Formatação */}
        <section className="p-6 bg-white rounded-xl border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2 mb-6">
            <BookOpen size={22} className="text-blue-500" /> Guia de Formatação
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 flex items-center gap-2 mb-3">
                <Pencil size={16} className="text-gray-400" /> Como Formatar
              </h3>
              <pre className="p-4 bg-gray-50 rounded-lg text-sm overflow-x-auto font-mono text-gray-700 border border-gray-100">
{`[Verso 1]
C      F
Aleluia, aleluia
Am     G
Que reina em meu coração

[Refrão]
C           F
Você é santo, você é digno`}
              </pre>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 flex items-center gap-2 mb-3">
                <Target size={16} className="text-gray-400" /> Boas Práticas
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Acordes na linha de cima da letra, ou entre colchetes
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Inclua seções (Verso, Refrão)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Verifique antes de enviar
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500">✗</span> Não copie sem permissão
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="font-medium text-gray-900 flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-amber-500" /> Direitos Autorais
            </h3>
            <p className="text-sm text-gray-500">
              Ao enviar, você confirma que a cifra é uma interpretação original ou baseada em fontes públicas.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
