import { motion } from 'framer-motion';

const CARDS = [
  {
    chave: 'economiaMensal',
    titulo: 'Economia mensal',
    legenda: 'Neste mês',
    icone: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    cor: 'emerald',
  },
  {
    chave: 'economiaAnual',
    titulo: 'Economia anual',
    legenda: 'Projeção 12 meses',
    icone: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
    cor: 'blue',
  },
  {
    chave: 'percentualDesconto',
    titulo: 'Desconto',
    legenda: 'Percentual aplicado',
    icone: 'M9 7h.01M15 17h.01M7 17L17 7',
    cor: 'orange',
  },
];

const CORES = {
  emerald: {
    borda: 'border-emerald-200 dark:border-emerald-500/25',
    fundo: 'from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/[0.04]',
    texto: 'text-emerald-700 dark:text-emerald-300',
    icone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  blue: {
    borda: 'border-blue-200 dark:border-indigo-500/25',
    fundo: 'from-blue-50 to-indigo-50 dark:from-indigo-500/10 dark:to-violet-500/[0.04]',
    texto: 'text-blue-700 dark:text-indigo-300',
    icone: 'bg-blue-100 text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  },
  orange: {
    borda: 'border-orange-200 dark:border-orange-500/25',
    fundo: 'from-orange-50 to-amber-50 dark:from-orange-500/10 dark:to-amber-500/[0.04]',
    texto: 'text-orange-600 dark:text-orange-300',
    icone: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  },
};

export function SummaryCards({ resumo }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CARDS.map(({ chave, titulo, legenda, icone, cor }, i) => {
        const c = CORES[cor];
        const valor = resumo?.[chave];

        return (
          <motion.div
            key={chave}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className={`rounded-[20px] p-4 bg-gradient-to-br ${c.fundo} border ${c.borda}
              shadow-sm shadow-blue-50/40 dark:shadow-none`}
          >
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${c.icone}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={icone} />
                </svg>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {titulo}
              </span>
            </div>

            <p className={`text-[26px] sm:text-[28px] font-black leading-none tracking-tight break-words ${c.texto}`}>
              {valor || '—'}
            </p>
            <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-500">{legenda}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
