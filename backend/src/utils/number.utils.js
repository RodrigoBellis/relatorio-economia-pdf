/**
 * Conversao e formatacao numerica no padrao brasileiro.
 *
 * O PDF (e a digitacao manual) pode trazer o mesmo valor em formatos
 * diferentes: "1.742,90" (BR), "1742.9" (ponto decimal), "64.7" ou "64,7".
 * O parser anterior removia TODOS os pontos antes de trocar a virgula,
 * o que transformava "64.7" em 647 e "1742.9" em 17429.
 */

export const temValor = (valor) =>
  valor !== null && valor !== undefined && String(valor).trim() !== "";

const SO_MILHAR_PONTO = /^\d{1,3}(\.\d{3})+$/;
const SO_MILHAR_VIRGULA = /^\d{1,3}(,\d{3})+$/;

/**
 * Converte um valor textual em Number, aceitando padrao BR e padrao com
 * ponto decimal. Retorna null quando nao houver numero valido.
 */
export const paraNumero = (valor) => {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? valor : null;
  }
  if (!temValor(valor)) return null;

  // Remove R$, %, "kWh", espacos e demais ruidos.
  let texto = String(valor).trim().replace(/[^\d.,-]/g, "");
  if (!texto) return null;

  const negativo = texto.startsWith("-");
  texto = texto.replace(/-/g, "");
  if (!texto) return null;

  const temVirgula = texto.includes(",");
  const temPonto = texto.includes(".");

  if (temVirgula && temPonto) {
    // O separador decimal e o ultimo simbolo que aparece.
    if (texto.lastIndexOf(",") > texto.lastIndexOf(".")) {
      texto = texto.replace(/\./g, "").replace(",", ".");
    } else {
      texto = texto.replace(/,/g, "");
    }
  } else if (temVirgula) {
    texto = SO_MILHAR_VIRGULA.test(texto)
      ? texto.replace(/,/g, "")
      : texto.replace(",", ".");
  } else if (temPonto) {
    // "1.742" = milhar BR; "64.7" / "1742.9" = decimal com ponto.
    if (SO_MILHAR_PONTO.test(texto)) {
      texto = texto.replace(/\./g, "");
    }
  }

  const numero = Number(texto);
  if (!Number.isFinite(numero)) return null;
  return negativo ? -numero : numero;
};

/** Formata um Number no padrao BR com casas decimais fixas. */
export const numeroParaBR = (numero, casas = 2) =>
  numero.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });

/** "64.7" -> "64,70" | "1742.9" -> "1.742,90". Mantem o texto se nao for numero. */
export const formatarNumero = (valor, casas = 2) => {
  const numero = paraNumero(valor);
  return numero === null ? String(valor ?? "").trim() : numeroParaBR(numero, casas);
};

/** "64.7" -> "R$ 64,70" */
export const formatarMoedaComPrefixo = (valor) => {
  const numero = paraNumero(valor);
  return numero === null
    ? String(valor ?? "").trim()
    : `R$ ${numeroParaBR(numero, 2)}`;
};

/** "25.5" ou "25,5%" -> "25,50%" */
export const formatarPercentual = (valor) => {
  const numero = paraNumero(valor);
  return numero === null
    ? String(valor ?? "").trim()
    : `${numeroParaBR(numero, 2)}%`;
};
