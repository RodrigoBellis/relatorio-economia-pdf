from flask import Flask, request, render_template, jsonify
import re
import pdfplumber

app = Flask(__name__)

CAMPOS = {
    "periodo": r"Período Referente\s+([0-9]{2}/[0-9]{4})",
    "instalacao": r"Número Instalação\s+([0-9]+)",
    "cliente": r"Cliente\s+(.+)",
    "desconto": r"Desconto L[íi]quido Aplicado\s+([0-9.,%]+)",
    "consumo": r"Consumo Energia \(kWh\)\s+([0-9.,]+)",
    "credito": r"Crédito Injetado \(kWh\)\s+([0-9.,]+)",
    "sem_credito": r"Conta Distribuidora sem Crédito de Energia\s+R\$\s*([0-9.,]+)",
    "fatura": r"Fatura Net\+\s*Energia\s+R\$\s*([0-9.,]+)",
    "economia": r"Economia Mensal\s+R\$\s*([0-9.,]+)",
    "co2": r"Redu[cç][aã]o de Emiss[aã]o de CO.?2 \(Kg/m[eê]s\)\s+([0-9.,]+)",
    "vencimento": r"Data Vencimento\s+([0-9]{2}/[0-9]{2}/[0-9]{4})",
    "pagamento": r"Tipo de Pagamento\s+([A-Za-zÀ-ÿ ]+)",
}

SO_MILHAR_PONTO = re.compile(r"^\d{1,3}(\.\d{3})+$")
SO_MILHAR_VIRGULA = re.compile(r"^\d{1,3}(,\d{3})+$")


def para_numero(valor):
    """Converte texto em float aceitando padrão BR e ponto decimal.

    O PDF pode trazer o mesmo valor como "1.742,90", "1742.9" ou "64.7".
    Remover todos os pontos antes de trocar a vírgula transformaria
    "64.7" em 647, por isso o separador é detectado caso a caso.
    """
    if valor is None:
        return None
    if isinstance(valor, (int, float)):
        return float(valor)

    texto = re.sub(r"[^\d.,-]", "", str(valor).strip())
    if not texto:
        return None

    negativo = texto.startswith("-")
    texto = texto.replace("-", "")
    if not texto:
        return None

    tem_virgula = "," in texto
    tem_ponto = "." in texto

    if tem_virgula and tem_ponto:
        # O separador decimal é o último símbolo que aparece.
        if texto.rfind(",") > texto.rfind("."):
            texto = texto.replace(".", "").replace(",", ".")
        else:
            texto = texto.replace(",", "")
    elif tem_virgula:
        texto = texto.replace(",", "") if SO_MILHAR_VIRGULA.match(texto) else texto.replace(",", ".")
    elif tem_ponto:
        # "1.742" = milhar BR; "64.7" / "1742.9" = decimal com ponto.
        if SO_MILHAR_PONTO.match(texto):
            texto = texto.replace(".", "")

    try:
        numero = float(texto)
    except ValueError:
        return None

    return -numero if negativo else numero


def numero_para_br(numero: float, casas: int = 2) -> str:
    texto = f"{numero:,.{casas}f}"
    return texto.replace(",", "\x00").replace(".", ",").replace("\x00", ".")


def formatar_numero(valor, casas: int = 2) -> str:
    """"64.7" -> "64,70" | "1742.9" -> "1.742,90"."""
    numero = para_numero(valor)
    return str(valor or "").strip() if numero is None else numero_para_br(numero, casas)


def formatar_percentual(valor) -> str:
    """"25.5" ou "25,5%" -> "25,50%"."""
    numero = para_numero(valor)
    return str(valor or "").strip() if numero is None else f"{numero_para_br(numero)}%"


def limpar_valor(texto: str) -> str:
    return re.sub(r"\s+", " ", texto).strip()

def extrair_campo(texto: str, padrao: str) -> str:
    match = re.search(padrao, texto, re.IGNORECASE)
    return limpar_valor(match.group(1)) if match else ""

def extrair_texto_pdf(arquivo_pdf) -> str:
    texto = []
    with pdfplumber.open(arquivo_pdf) as pdf:
        for pagina in pdf.pages:
            pagina_texto = pagina.extract_text() or ""
            texto.append(pagina_texto)
    return "\n".join(texto)

def dados_do_relatorio(texto: str) -> dict:
    dados = {}
    for chave, padrao in CAMPOS.items():
        dados[chave] = extrair_campo(texto, padrao)

    pagamento = dados.get("pagamento", "").strip()
    if pagamento.lower() == "boleto":
        dados["pagamento"] = "Boleto bancário"
    elif pagamento:
        dados["pagamento"] = pagamento
    else:
        dados["pagamento"] = "Boleto bancário"

    return dados

def campos_formatados(dados: dict) -> dict:
    """Mesmos dados, com os valores no padrão brasileiro (2 casas)."""
    return {
        **dados,
        "economia": formatar_numero(dados.get("economia")),
        "fatura": formatar_numero(dados.get("fatura")),
        "sem_credito": formatar_numero(dados.get("sem_credito")),
        "credito": formatar_numero(dados.get("credito")),
        "consumo": formatar_numero(dados.get("consumo")),
        "co2": formatar_numero(dados.get("co2")),
        "desconto": formatar_percentual(dados.get("desconto")),
    }


def gerar_mensagem(dados: dict) -> str:
    dados = campos_formatados(dados)
    return f"""Boa tarde! 🌞

Aqui é o Bellis, da Net + Energia.
Segue a fatura referente ao mês *{dados.get('periodo', '')}*, com todos os detalhes da sua economia:

💡 Resumo da Economia

Sua economia neste mês foi de R$ *{dados.get('economia', '')}*.
Além disso, você evitou a emissão de *{dados.get('co2', '')} kg de CO₂*, contribuindo para um futuro mais sustentável. ♻️⚡

🔢 Dados da Instalação

Número da Instalação: *{dados.get('instalacao', '')}*
Cliente: *{dados.get('cliente', '')}*

📊 Detalhes da Fatura

💰 Valor a pagar: R$ *{dados.get('fatura', '')}*
📅 Vencimento: *{dados.get('vencimento', '')}*
🔌 Conta da distribuidora sem crédito: R$ *{dados.get('sem_credito', '')}*
⚡ Crédito injetado: *{dados.get('credito', '')} kWh*
🔋 Energia consumida: *{dados.get('consumo', '')} kWh*
💵 Desconto líquido aplicado: *{dados.get('desconto', '')}*

💳 Forma de pagamento: *{dados.get('pagamento', '')}*

Qualquer dúvida, estou à disposição!
Atenciosamente,
Bellis – Net+ Energia"""


def remover_formatacao_whatsapp(mensagem: str) -> str:
    """Mesma mensagem, sem os asteriscos de formatação do WhatsApp."""
    return (mensagem or "").replace("*", "")


@app.route("/")
def index():
    return render_template("index.html")

@app.route("/gerar-mensagem", methods=["POST"])
def gerar():
    if "pdf" not in request.files:
        return jsonify({"erro": "Nenhum arquivo enviado."}), 400

    arquivo = request.files["pdf"]

    if arquivo.filename == "":
        return jsonify({"erro": "Arquivo inválido."}), 400

    try:
        texto = extrair_texto_pdf(arquivo)
        dados = dados_do_relatorio(texto)
        mensagem = gerar_mensagem(dados)
        return jsonify({
            "sucesso": True,
            "mensagem": mensagem,
            "mensagem_whatsapp": mensagem,
            "mensagem_email": remover_formatacao_whatsapp(mensagem),
            "campos": campos_formatados(dados),
            "dados": dados
        })
    except Exception as e:
        return jsonify({"erro": f"Erro ao processar PDF: {str(e)}"}), 500

if __name__ == "__main__":
    from waitress import serve
    serve(app, host="127.0.0.1", port=5000)