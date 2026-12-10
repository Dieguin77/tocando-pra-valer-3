import { useState } from 'react';
import { Music, Mic, FileText, Send, Loader2, CheckCircle, AlertCircle, Mail, MessageCircle } from 'lucide-react';
import Button from './ui/Button';
import { CAMPO } from './ui/field';
import { linkWhatsApp } from '../data/site';
import { enviarCifra, getBackendInfo } from '../services/cifrasService';
import { enviarConfirmacao, notificarAdminNovaCifra } from '../services/emailService';

const MENSAGEM_CIFRA = 'Olá! Quero enviar uma cifra para o Tocando Pra Valer.\nTítulo:\nArtista:\nTom:\nCifra:';

// Sem servidor configurado o texto da cifra ficaria só no navegador de quem envia
export default function UploadCifra() {
  return getBackendInfo().isConfigured ? <FormularioCifra /> : <EnvioPorWhatsApp />;
}

function EnvioPorWhatsApp() {
  return (
    <div className="rounded-xl bg-faixa p-6">
      <h2 className="mb-2 text-xl font-semibold">Envie pelo WhatsApp</h2>
      <p className="mb-6 text-suave">Mande o título, o artista, o tom e a cifra numa mensagem.</p>
      <Button href={linkWhatsApp(MENSAGEM_CIFRA)}>
        <MessageCircle size={20} /> Enviar pelo WhatsApp
      </Button>
    </div>
  );
}

function FormularioCifra() {
  const [formData, setFormData] = useState({
    titulo: '',
    artista: '',
    cifra: '',
    tom: 'C',
    compositor: '',
    dificuldade: 'intermediário',
    comentarios: '',
    email: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  const dificuldades = ['Fácil', 'Intermediário', 'Difícil'];
  const tons = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.titulo.trim()) newErrors.titulo = 'Título é obrigatório';
    if (!formData.artista.trim()) newErrors.artista = 'Artista é obrigatório';
    if (!formData.cifra.trim()) newErrors.cifra = 'A cifra é obrigatória';
    if (formData.cifra.trim().length < 20)
      newErrors.cifra = 'A cifra deve ter pelo menos 20 caracteres';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'E-mail inválido';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setOfflineMode(false);

    try {
      // Usar o novo serviço de cifras
      const result = await enviarCifra(formData);

      if (result.offline) {
        setOfflineMode(true);
      }

      // Enviar e-mail de confirmação se o cliente informou o e-mail
      if (formData.email) {
        try {
          await enviarConfirmacao(formData.email, formData.titulo, formData.artista);
          console.log('✅ E-mail de confirmação enviado para:', formData.email);
        } catch (emailError) {
          console.warn('⚠️ Não foi possível enviar e-mail de confirmação:', emailError);
        }
      }

      // Notificar administrador sobre nova cifra pendente de revisão
      try {
        await notificarAdminNovaCifra(result.cifra);
        console.log('✅ Administrador notificado sobre nova cifra pendente.');
      } catch (notifError) {
        console.warn('⚠️ Não foi possível notificar o administrador:', notifError);
      }

      setSuccess(true);
      setFormData({
        titulo: '',
        artista: '',
        cifra: '',
        tom: 'C',
        compositor: '',
        dificuldade: 'intermediário',
        comentarios: '',
        email: '',
      });

      setTimeout(() => {
        setSuccess(false);
        setOfflineMode(false);
      }, 5000);
    } catch (error) {
      console.error('Erro ao enviar cifra:', error);
      setErrors({ submit: 'Erro ao enviar cifra. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = CAMPO;
  const inputErrorClasses = `${CAMPO} !border-red-500`;
  const labelClasses = "mb-2 flex items-center gap-2 font-medium";

  return (
    <div>
      {success && (
        <div className={`flex items-center gap-3 p-4 rounded-lg mb-6 ${
          offlineMode 
            ? 'border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100'
            : 'border border-green-300 bg-green-50 text-green-900 dark:border-green-700 dark:bg-green-950 dark:text-green-100'
        }`}>
          <CheckCircle size={20} className="shrink-0" />
          <div>
            <span>
              {offlineMode 
                ? 'Não foi possível enviar agora. A cifra ficou salva só neste navegador.'
                : 'Cifra enviada com sucesso! Obrigado por contribuir 🎵'
              }
            </span>
            {offlineMode && (
              <p className="mt-1 text-xs">
                Tente de novo mais tarde ou mande pelo WhatsApp.
              </p>
            )}
          </div>
        </div>
      )}

      {errors.submit && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-100">
          <AlertCircle size={20} className="shrink-0" />
          <span>{errors.submit}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Linha 1: Título e Artista */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>
              <Music size={16} className="text-suave" /> Título da Música *
            </label>
            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              placeholder="Ex: Aleluia"
              className={errors.titulo ? inputErrorClasses : inputClasses}
            />
            {errors.titulo && (
              <span className="text-xs text-red-600 dark:text-red-400 mt-1 block">{errors.titulo}</span>
            )}
          </div>

          <div>
            <label className={labelClasses}>
              <Mic size={16} className="text-suave" /> Artista *
            </label>
            <input
              type="text"
              name="artista"
              value={formData.artista}
              onChange={handleChange}
              placeholder="Ex: Gabriela Rocha"
              className={errors.artista ? inputErrorClasses : inputClasses}
            />
            {errors.artista && (
              <span className="text-xs text-red-600 dark:text-red-400 mt-1 block">{errors.artista}</span>
            )}
          </div>
        </div>

        {/* E-mail para confirmação */}
        <div>
          <label className={labelClasses}>
            <Mail size={16} className="text-suave" /> Seu E-mail (opcional)
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Ex: seu@email.com"
            className={errors.email ? inputErrorClasses : inputClasses}
          />
          {errors.email && (
            <span className="text-xs text-red-600 dark:text-red-400 mt-1 block">{errors.email}</span>
          )}
          <span className="text-xs text-suave mt-1 block">Informe seu e-mail para receber confirmação quando a cifra for enviada</span>
        </div>

        {/* Linha 2: Compositor, Tom, Dificuldade */}
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className={labelClasses}>
              Compositor
            </label>
            <input
              type="text"
              name="compositor"
              value={formData.compositor}
              onChange={handleChange}
              placeholder="Ex: Gabriela Rocha"
              className={inputClasses}
            />
          </div>

          <div>
            <label className={labelClasses}>
              Tom
            </label>
            <select 
              name="tom" 
              value={formData.tom} 
              onChange={handleChange}
              className={inputClasses}
            >
              {tons.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClasses}>
              Dificuldade
            </label>
            <select
              name="dificuldade"
              value={formData.dificuldade}
              onChange={handleChange}
              className={inputClasses}
            >
              {dificuldades.map(d => (
                <option key={d} value={d.toLowerCase()}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Cifra */}
        <div>
          <label className={labelClasses}>
            <FileText size={16} className="text-suave" /> Cifra (com acordes) *
          </label>
          <textarea
            name="cifra"
            value={formData.cifra}
            onChange={handleChange}
            placeholder={`Cole a cifra aqui. Ex:\nC      F\nAleluia, aleluia\nAm     G\nQue reina em meu coração`}
            rows="10"
            className={`${errors.cifra ? inputErrorClasses : inputClasses} font-mono resize-y`}
          />
          <div className="flex justify-between mt-2">
            <span className="text-xs text-suave">
              {formData.cifra.length} caracteres
            </span>
            {errors.cifra && (
              <span className="text-xs text-red-600 dark:text-red-400">{errors.cifra}</span>
            )}
          </div>
        </div>

        {/* Comentários */}
        <div>
          <label className={labelClasses}>
            Comentários (opcional)
          </label>
          <textarea
            name="comentarios"
            value={formData.comentarios}
            onChange={handleChange}
            placeholder="Ex: Essa é a versão simplificada, toque com cuidado no refrão..."
            rows="3"
            className={inputClasses}
          />
        </div>

        {/* Botão de Envio */}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" /> Enviando...
            </>
          ) : (
            <>
              <Send size={20} /> Enviar cifra
            </>
          )}
        </Button>

        <p className="text-sm text-suave">A cifra é revisada antes de ser publicada.</p>
      </form>
    </div>
  );
}

