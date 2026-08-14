import { useState } from 'react';
import { motion } from 'framer-motion';
import { SectionCard } from './SectionCard';
import { copiarTexto } from '../utils/messageActions';

function CopyIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function MessageCard({
  titulo,
  descricao,
  icone,
  badge,
  texto,
  onTextoChange,
  somenteLeitura = false,
  rotuloCopiar,
  acaoExtra,
  delay = 0,
}) {
  const [copiado, setCopiado] = useState(false);
  const temTexto = Boolean(texto && texto.trim());

  const onCopiar = async () => {
    try {
      await copiarTexto(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Falha ao copiar.');
    }
  };

  return (
    <SectionCard
      icone={icone}
      titulo={titulo}
      descricao={descricao}
      delay={delay}
      acoes={
        <>
          {badge}
          <motion.button
            type="button"
            onClick={onCopiar}
            disabled={!temTexto}
            whileHover={temTexto ? { scale: 1.03 } : undefined}
            whileTap={temTexto ? { scale: 0.96 } : undefined}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12.5px] font-bold
              transition-colors duration-200 border
              ${copiado
                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-white/[0.04] border-blue-100 dark:border-white/[0.08] text-blue-700 dark:text-indigo-300 hover:bg-blue-50 dark:hover:bg-white/[0.07]'}
              disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {copiado ? <CheckIcon /> : <CopyIcon />}
            {copiado ? 'Copiado!' : rotuloCopiar}
          </motion.button>
          {acaoExtra}
        </>
      }
    >
      <textarea
        value={texto}
        readOnly={somenteLeitura}
        onChange={(e) => onTextoChange?.(e.target.value)}
        placeholder="A mensagem aparecerá aqui após processar o PDF..."
        className="w-full min-h-[260px] sm:min-h-[320px] resize-y rounded-[16px] p-4
          text-[13.5px] leading-[1.8] outline-none font-mono
          bg-white dark:bg-[#0d0d1a]
          border border-blue-100 dark:border-white/[0.06]
          text-slate-800 dark:text-slate-200
          placeholder-slate-400 dark:placeholder-slate-700
          transition-all duration-200
          focus:border-indigo-300 dark:focus:border-indigo-500/40
          focus:shadow-[0_0_0_3px_rgba(99,102,241,0.1)]
          read-only:text-slate-600 dark:read-only:text-slate-400"
      />
    </SectionCard>
  );
}
