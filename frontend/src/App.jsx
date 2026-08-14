import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BackgroundOrbs } from './components/BackgroundOrbs';
import { Hero } from './components/Hero';
import { MessageCard } from './components/MessageCard';
import { SectionCard, FieldList } from './components/SectionCard';
import { SidebarInfo } from './components/SidebarInfo';
import { SummaryCards } from './components/SummaryCards';
import { UploadPanel } from './components/UploadPanel';
import { useMessageGenerator } from './hooks/useMessageGenerator';
import { abrirNoWhatsApp } from './utils/messageActions';

function Icon({ d }) {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function App() {
  /* ── dark mode ── */
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('netplus-theme');
    return saved !== null ? saved === 'dark' : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('netplus-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const {
    fileRef, mensagem, mensagemEmail, onMensagemChange,
    resumo, campos, carregando, temResultado, status,
    enviarPdf, limpar,
  } = useMessageGenerator();

  const onAbrirWhatsApp = () => {
    try {
      abrirNoWhatsApp(mensagem);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Falha ao abrir WhatsApp.');
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-300
      bg-gradient-to-b from-[#f8fbff] via-[#f3f7ff] to-[#eef4ff]
      dark:bg-none dark:bg-[#06060e]
      text-slate-900 dark:text-slate-100 font-sans"
    >
      <BackgroundOrbs />
      <div className="fixed inset-0 bg-grid pointer-events-none z-0 opacity-70" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-5 py-8 pb-6"
      >
        <Hero dark={dark} setDark={setDark} />

        <div className="content-grid grid gap-5 items-start">
          <style>{`
            .content-grid{grid-template-columns:300px 1fr}
            @media(max-width:960px){.content-grid{grid-template-columns:1fr}}
          `}</style>

          <SidebarInfo />

          <main className="flex flex-col gap-4 min-w-0">
            {/* 1. PDF */}
            <UploadPanel
              fileRef={fileRef}
              status={status}
              carregando={carregando}
              temResultado={temResultado}
              onEnviarPdf={enviarPdf}
              onLimpar={limpar}
            />

            {/* 2. Mensagem WhatsApp */}
            <MessageCard
              icone={<WhatsAppIcon />}
              titulo="Mensagem WhatsApp"
              descricao="Com asteriscos de formatação"
              texto={mensagem}
              onTextoChange={onMensagemChange}
              rotuloCopiar="Copiar WhatsApp"
              delay={0.04}
              acaoExtra={
                <motion.button
                  type="button"
                  onClick={onAbrirWhatsApp}
                  disabled={!temResultado}
                  whileHover={temResultado ? { scale: 1.03 } : undefined}
                  whileTap={temResultado ? { scale: 0.96 } : undefined}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12.5px] font-bold
                    text-white transition-opacity duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
                >
                  <WhatsAppIcon />
                  Abrir
                </motion.button>
              }
            />

            {/* 3. Mensagem E-mail */}
            <MessageCard
              icone={<Icon d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />}
              titulo="Mensagem E-mail"
              descricao="Mesmo conteúdo, sem asteriscos"
              texto={mensagemEmail}
              somenteLeitura
              rotuloCopiar="Copiar E-mail"
              delay={0.08}
            />

            {/* 4. Resultado da economia — destaque */}
            <SectionCard
              icone={<Icon d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />}
              titulo="Resultado da economia"
              descricao="Valores no padrão brasileiro (R$ 0,00)"
              delay={0.12}
            >
              <SummaryCards resumo={resumo} />
            </SectionCard>

            {/* 5. Dados do cliente */}
            <SectionCard
              icone={<Icon d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />}
              titulo="Dados do cliente"
              delay={0.16}
            >
              <FieldList
                itens={[
                  { rotulo: 'Cliente', valor: campos.cliente, destaque: true },
                  { rotulo: 'Nº da instalação', valor: campos.instalacao },
                ]}
              />
            </SectionCard>

            {/* 6. Dados da conta */}
            <SectionCard
              icone={<Icon d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />}
              titulo="Dados da conta"
              descricao="Extraídos do PDF"
              delay={0.2}
            >
              <FieldList
                itens={[
                  { rotulo: 'Período', valor: campos.periodo },
                  { rotulo: 'Vencimento', valor: campos.vencimento },
                  { rotulo: 'Valor a pagar', valor: campos.fatura, destaque: true },
                  { rotulo: 'Custo sem a Net+', valor: campos.semCredito },
                  { rotulo: 'Energia consumida', valor: campos.consumo },
                  { rotulo: 'Crédito compensado', valor: campos.credito },
                  { rotulo: 'CO2 evitado', valor: campos.co2 },
                  { rotulo: 'Forma de pagamento', valor: campos.pagamento },
                ]}
              />
            </SectionCard>
          </main>
        </div>

        <p className="mt-5 text-center text-[11.5px] tracking-wider text-slate-400 dark:text-slate-600">
          Net+ Energia © 2026 — Economia inteligente para sua conta de luz.
        </p>
      </motion.div>
    </div>
  );
}
