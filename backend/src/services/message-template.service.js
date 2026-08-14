import {
  formatarMoedaComPrefixo,
  formatarNumero,
  formatarPercentual,
  numeroParaBR,
  paraNumero,
  temValor,
} from "../utils/number.utils.js";

const emNegrito = (valor) => `*${String(valor).trim()}*`;

/** Economia mensal como Number (fonte unica de calculo). */
const calcularEconomiaNumero = (dados) => {
  const economiaInformada = paraNumero(dados.economia);
  if (economiaInformada !== null) return economiaInformada;

  const semCredito = paraNumero(dados.sem_credito);
  const fatura = paraNumero(dados.fatura);
  if (semCredito === null || fatura === null) return null;

  return Math.max(0, semCredito - fatura);
};

/** Percentual de desconto: usa o extraido do PDF ou deriva de economia/custo. */
const calcularPercentualDesconto = (dados, economia) => {
  const informado = paraNumero(dados.desconto);
  if (informado !== null) return informado;

  const semCredito = paraNumero(dados.sem_credito);
  if (economia === null || semCredito === null || semCredito === 0) return null;

  return (economia / semCredito) * 100;
};

/** Resumo com os valores ja formatados no padrao BR (usado nos cards do front). */
export const montarResumo = (dados) => {
  const economia = calcularEconomiaNumero(dados);
  const percentual = calcularPercentualDesconto(dados, economia);

  return {
    economiaMensal: economia === null ? "" : `R$ ${numeroParaBR(economia, 2)}`,
    economiaAnual: economia === null ? "" : `R$ ${numeroParaBR(economia * 12, 2)}`,
    percentualDesconto: percentual === null ? "" : `${numeroParaBR(percentual, 2)}%`,
    economiaMensalNumero: economia,
    economiaAnualNumero: economia === null ? null : economia * 12,
    percentualDescontoNumero: percentual,
  };
};

/** Campos do PDF ja formatados para exibicao na tela. */
export const montarCamposFormatados = (dados) => ({
  cliente: dados.cliente || "",
  instalacao: dados.instalacao || "",
  periodo: dados.periodo || "",
  vencimento: dados.vencimento || "",
  pagamento: dados.pagamento || "",
  fatura: temValor(dados.fatura) ? formatarMoedaComPrefixo(dados.fatura) : "",
  semCredito: temValor(dados.sem_credito)
    ? formatarMoedaComPrefixo(dados.sem_credito)
    : "",
  credito: temValor(dados.credito) ? `${formatarNumero(dados.credito)} kWh` : "",
  consumo: temValor(dados.consumo) ? `${formatarNumero(dados.consumo)} kWh` : "",
  desconto: temValor(dados.desconto) ? formatarPercentual(dados.desconto) : "",
  co2: temValor(dados.co2) ? `${formatarNumero(dados.co2)} kg` : "",
});

export const gerarMensagem = (dados) => {
  const economia = calcularEconomiaNumero(dados);
  const campos = montarCamposFormatados(dados);
  const linhasResumo = [];

  if (economia !== null) {
    linhasResumo.push(
      `Sua economia neste mês foi de R$ ${emNegrito(numeroParaBR(economia, 2))}.`
    );
  }

  if (campos.co2) {
    linhasResumo.push(
      `Além disso, você evitou a emissão de ${emNegrito(
        `${campos.co2} de CO2`
      )}, contribuindo para um futuro mais sustentável. ♻️⚡`
    );
  }

  const linhasFatura = [
    campos.fatura
      ? `💰 Valor a pagar: R$ ${emNegrito(formatarNumero(dados.fatura))}`
      : "",
    campos.vencimento ? `📅 Vencimento: ${emNegrito(campos.vencimento)}` : "",
    campos.semCredito
      ? `🔌 Custo sem a Net+ Energia: R$ ${emNegrito(formatarNumero(dados.sem_credito))}`
      : "",
    campos.credito ? `⚡ Crédito compensado: ${emNegrito(campos.credito)}` : "",
    campos.consumo ? `🔋 Energia consumida: ${emNegrito(campos.consumo)}` : "",
    campos.desconto
      ? `💵 Desconto líquido aplicado: ${emNegrito(campos.desconto)}`
      : "",
  ].filter(Boolean);

  return `Boa tarde! 🌞

Aqui é o Bellis, da Net + Energia.
Segue a fatura referente ao mês ${emNegrito(dados.periodo || "--/----")}, com todos os detalhes da sua economia:

💡 Resumo da Economia

${linhasResumo.length ? linhasResumo.join("\n") : "Não foi possível calcular a economia neste documento."}

🔢 Dados da Instalação

Número da Instalação: ${emNegrito(dados.instalacao || "-")}
Cliente: ${emNegrito(dados.cliente || "-")}

📊 Detalhes da Fatura

${linhasFatura.length ? linhasFatura.join("\n") : "Não foram encontrados dados detalhados da fatura neste documento."}

💳 Forma de pagamento: ${emNegrito(dados.pagamento || "Asaas")}

Qualquer dúvida, estou à disposição!
Atenciosamente,
Bellis - Net+ Energia`;
};

/** Mesma mensagem, sem os asteriscos de formatacao do WhatsApp. */
export const removerFormatacaoWhatsApp = (mensagem) =>
  String(mensagem || "").replace(/\*/g, "");

export const gerarMensagens = (dados) => {
  const whatsapp = gerarMensagem(dados);
  return {
    whatsapp,
    email: removerFormatacaoWhatsApp(whatsapp),
    resumo: montarResumo(dados),
    campos: montarCamposFormatados(dados),
  };
};
