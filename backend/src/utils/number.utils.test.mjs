import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatarMoedaComPrefixo,
  formatarNumero,
  formatarPercentual,
  paraNumero,
} from "./number.utils.js";
import { gerarMensagens } from "../services/message-template.service.js";

test("paraNumero aceita inteiro, 1 e 2 casas, BR e ponto decimal", () => {
  assert.equal(paraNumero("64"), 64);
  assert.equal(paraNumero("64.7"), 64.7);
  assert.equal(paraNumero("64,7"), 64.7);
  assert.equal(paraNumero("64.70"), 64.7);
  assert.equal(paraNumero("64,70"), 64.7);
  assert.equal(paraNumero("1742.9"), 1742.9);
  assert.equal(paraNumero("1742,9"), 1742.9);
  assert.equal(paraNumero("1.742,90"), 1742.9);
  assert.equal(paraNumero("1,742.90"), 1742.9);
  assert.equal(paraNumero("1.742"), 1742);
  assert.equal(paraNumero("R$ 1.742,90"), 1742.9);
  assert.equal(paraNumero("25,5%"), 25.5);
  assert.equal(paraNumero("-64.7"), -64.7);
  assert.equal(paraNumero(""), null);
  assert.equal(paraNumero("abc"), null);
});

test("formatadores no padrao BR", () => {
  assert.equal(formatarMoedaComPrefixo("64.7"), "R$ 64,70");
  assert.equal(formatarMoedaComPrefixo("1742.9"), "R$ 1.742,90");
  assert.equal(formatarMoedaComPrefixo("1742"), "R$ 1.742,00");
  assert.equal(formatarPercentual("25.5"), "25,50%");
  assert.equal(formatarPercentual("25,5%"), "25,50%");
  assert.equal(formatarNumero("340.5"), "340,50");
});

const CENARIOS = {
  inteiro: { sem_credito: "300", fatura: "235", desconto: "25", co2: "1742" },
  umaCasa: { sem_credito: "299.7", fatura: "235", desconto: "25.5", co2: "1742.9" },
  duasCasas: { sem_credito: "299,70", fatura: "235,00", desconto: "25,50", co2: "1.742,90" },
};

for (const [nome, base] of Object.entries(CENARIOS)) {
  test(`mensagens consistentes (${nome})`, () => {
    const dados = {
      ...base,
      cliente: "Fulano",
      instalacao: "12.317.995.018-26",
      periodo: "07/2026",
      vencimento: "10/08/2026",
      consumo: "340.5",
      credito: "310.5",
      pagamento: "Boleto bancario",
    };
    const { whatsapp, email, resumo } = gerarMensagens(dados);

    // e-mail = whatsapp sem asteriscos
    assert.equal(email, whatsapp.replace(/\*/g, ""));
    assert.ok(!email.includes("*"));

    // valores sempre com 2 casas no padrao BR
    for (const linha of whatsapp.split("\n")) {
      for (const valor of linha.match(/R\$ \*?[\d.,]+/g) || []) {
        assert.match(valor, /R\$ \*?\d{1,3}(\.\d{3})*,\d{2}$/, `${nome}: ${valor}`);
      }
    }
    assert.match(resumo.economiaMensal, /^R\$ \d{1,3}(\.\d{3})*,\d{2}$/);
    assert.match(resumo.economiaAnual, /^R\$ \d{1,3}(\.\d{3})*,\d{2}$/);
    assert.match(resumo.percentualDesconto, /^\d{1,3}(\.\d{3})*,\d{2}%$/);
  });
}

test("valores especificos do enunciado", () => {
  const { whatsapp, email, resumo } = gerarMensagens({
    economia: "64.7",
    sem_credito: "1742.9",
    fatura: "1678.2",
    desconto: "25.5",
  });
  assert.ok(whatsapp.includes("R$ *64,70*"));
  assert.ok(whatsapp.includes("R$ *1.742,90*"));
  assert.ok(whatsapp.includes("*25,50%*"));
  assert.ok(email.includes("R$ 64,70"));
  assert.ok(email.includes("25,50%"));
  assert.equal(resumo.economiaMensal, "R$ 64,70");
  assert.equal(resumo.economiaAnual, "R$ 776,40");
  assert.equal(resumo.percentualDesconto, "25,50%");
});
