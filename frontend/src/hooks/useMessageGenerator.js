import { useMemo, useRef, useState } from "react";
import { gerarMensagemPorPdf } from "../services/messageApi";

const RESUMO_VAZIO = {
  economiaMensal: "",
  economiaAnual: "",
  percentualDesconto: "",
};

export const useMessageGenerator = () => {
  const fileRef = useRef(null);
  const [mensagem, setMensagem] = useState("");
  const [mensagemEmail, setMensagemEmail] = useState("");
  const [resumo, setResumo] = useState(RESUMO_VAZIO);
  const [campos, setCampos] = useState({});
  const [arquivo, setArquivo] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [status, setStatus] = useState(null);

  const atualizarStatus = (tipo, texto) => setStatus({ tipo, texto });

  const limpar = () => {
    setMensagem("");
    setMensagemEmail("");
    setResumo(RESUMO_VAZIO);
    setCampos({});
    setStatus(null);
    setArquivo("");
    if (fileRef.current) fileRef.current.value = "";
  };

  /* A mensagem de e-mail acompanha edicoes feitas na de WhatsApp:
     mesmo conteudo, apenas sem os asteriscos. */
  const onMensagemChange = (texto) => {
    setMensagem(texto);
    setMensagemEmail(texto.replace(/\*/g, ""));
  };

  const enviarPdf = async () => {
    const arquivoSelecionado = fileRef.current?.files?.[0];
    if (!arquivoSelecionado) {
      atualizarStatus("erro", "Selecione um PDF primeiro.");
      return;
    }

    setMensagem("");
    setMensagemEmail("");
    setResumo(RESUMO_VAZIO);
    setCampos({});
    setCarregando(true);

    try {
      atualizarStatus("info", "Processando PDF...");
      const data = await gerarMensagemPorPdf(arquivoSelecionado);
      const whatsapp = data?.mensagemWhatsapp || data?.mensagem || "";
      setMensagem(whatsapp);
      setMensagemEmail(data?.mensagemEmail ?? whatsapp.replace(/\*/g, ""));
      setResumo({ ...RESUMO_VAZIO, ...(data?.resumo || {}) });
      setCampos(data?.campos || {});
      setArquivo(arquivoSelecionado.name);
      atualizarStatus("sucesso", "Mensagem gerada com sucesso.");
    } catch (error) {
      const erroConhecido = error instanceof Error ? error.message : "";
      atualizarStatus(
        "erro",
        erroConhecido ||
          "Erro de conexao com o servidor. Inicie a API com `npm run dev:backend`."
      );
    } finally {
      setCarregando(false);
    }
  };

  const temResultado = useMemo(
    () => Boolean(mensagem && mensagem.trim()),
    [mensagem]
  );

  return {
    fileRef,
    mensagem,
    mensagemEmail,
    setMensagemEmail,
    onMensagemChange,
    resumo,
    campos,
    arquivo,
    carregando,
    temResultado,
    status,
    enviarPdf,
    limpar,
    atualizarStatus,
  };
};
