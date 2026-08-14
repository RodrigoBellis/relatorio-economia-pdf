import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SectionCard } from './SectionCard';

function statusStyle(tipo) {
  if (tipo === 'sucesso') return { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.22)' };
  if (tipo === 'erro')    return { color: '#f43f5e', bg: 'rgba(244,63,94,0.08)',  border: 'rgba(244,63,94,0.22)'  };
  return                         { color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',  border: 'rgba(6,182,212,0.22)'  };
}

function PdfIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
}

export function UploadPanel({ fileRef, status, carregando, temResultado, onEnviarPdf, onLimpar }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && fileRef.current) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileRef.current.files = dt.files;
      setFileName(file.name);
    }
  };

  return (
    <SectionCard
      icone={<PdfIcon />}
      titulo="PDF do relatório"
      descricao="Envie o relatório de economia para gerar as mensagens"
    >
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className="rounded-[18px] p-4 transition-all duration-200"
        style={{
          background: dragging ? 'rgba(99,102,241,0.06)' : 'transparent',
          border: dragging ? '2px dashed rgba(99,102,241,0.5)' : '1px dashed rgba(99,102,241,0.25)',
        }}
      >
        <input
          ref={fileRef}
          type="file"
          id="pdfFile"
          accept=".pdf"
          onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
          className="w-full text-[13px] cursor-pointer
            text-slate-700 dark:text-slate-300
            file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0
            file:text-[12px] file:font-semibold file:cursor-pointer
            file:bg-blue-100 file:text-blue-700
            dark:file:bg-indigo-500/15 dark:file:text-indigo-300
            hover:file:bg-blue-200 dark:hover:file:bg-indigo-500/25
            bg-transparent border-0 outline-none"
        />
        <p className="mt-2 text-[11.5px] text-slate-500 dark:text-slate-600">
          {fileName ? `Selecionado: ${fileName}` : 'Arraste o arquivo aqui ou clique para escolher (.pdf)'}
        </p>
      </div>

      <div className="flex gap-2.5 flex-wrap mt-4">
        <motion.button
          type="button"
          onClick={onEnviarPdf}
          disabled={carregando}
          whileHover={carregando ? undefined : { scale: 1.02 }}
          whileTap={carregando ? undefined : { scale: 0.97 }}
          className="btn-shine relative overflow-hidden flex items-center gap-2 px-5 py-2.5 rounded-2xl
            text-white font-bold text-[13.5px] transition-colors duration-200
            bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-wait"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          {carregando ? 'Processando...' : 'Gerar mensagem'}
        </motion.button>

        {temResultado && (
          <motion.button
            type="button"
            onClick={() => { setFileName(''); onLimpar(); }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-[13.5px]
              bg-white dark:bg-white/[0.04]
              border border-blue-100 dark:border-white/[0.08]
              text-slate-600 dark:text-slate-300
              hover:bg-blue-50 dark:hover:bg-white/[0.07] transition-colors duration-200"
          >
            Limpar
          </motion.button>
        )}
      </div>

      <div className="min-h-[34px] mt-3">
        <AnimatePresence>
          {status && (() => {
            const s = statusStyle(status.tipo);
            return (
              <motion.div
                key={status.texto}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-[12.5px] font-bold"
                style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
                {status.texto}
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>
    </SectionCard>
  );
}
