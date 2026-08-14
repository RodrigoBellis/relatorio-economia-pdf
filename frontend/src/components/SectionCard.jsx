import { motion } from 'framer-motion';

/* Bloco padrao de secao: titulo + acoes opcionais + conteudo. */
export function SectionCard({ icone, titulo, descricao, acoes, children, delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-[22px] overflow-hidden
        bg-white/70 dark:bg-white/[0.025]
        border border-blue-100 dark:border-white/[0.07]
        shadow-sm shadow-blue-50/40 dark:shadow-none"
    >
      <header className="flex items-center justify-between gap-3 flex-wrap px-4 sm:px-5 py-3.5
        border-b border-blue-50 dark:border-white/[0.05]
        bg-white/60 dark:bg-white/[0.02]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {icone && (
            <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0
              bg-blue-50 text-blue-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              {icone}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-bold text-slate-800 dark:text-slate-100 truncate">{titulo}</h3>
            {descricao && (
              <p className="text-[11.5px] text-slate-500 dark:text-slate-500 truncate">{descricao}</p>
            )}
          </div>
        </div>
        {acoes && <div className="flex items-center gap-2 flex-wrap">{acoes}</div>}
      </header>

      <div className="p-4 sm:p-5">{children}</div>
    </motion.section>
  );
}

/* Lista de pares rotulo/valor, responsiva. */
export function FieldList({ itens }) {
  const visiveis = itens.filter((item) => item.valor);

  if (!visiveis.length) {
    return (
      <p className="text-[12.5px] text-slate-400 dark:text-slate-600">
        Nenhum dado disponível. Gere a mensagem a partir de um PDF.
      </p>
    );
  }

  return (
    <dl className="grid gap-2.5 sm:grid-cols-2">
      {visiveis.map(({ rotulo, valor, destaque }) => (
        <div
          key={rotulo}
          className="flex flex-col gap-0.5 rounded-[14px] px-3.5 py-2.5
            bg-white/70 dark:bg-white/[0.03]
            border border-blue-50 dark:border-white/[0.05]"
        >
          <dt className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {rotulo}
          </dt>
          <dd className={`text-[14px] font-semibold break-words ${
            destaque
              ? 'text-blue-700 dark:text-indigo-300'
              : 'text-slate-800 dark:text-slate-200'
          }`}>
            {valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}
