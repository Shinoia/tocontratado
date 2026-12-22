# Tô Contratado

Site grátis que transforma estudos e experiências em um currículo simples, em PDF ou Word. Sem cadastro, sem biblioteca, sem propaganda.

| Arquivo | O que faz |
|---|---|
| `index.html` + `curriculo.js` | Formulário, prévia, checagem de 0 a 100, comparação com a vaga, PDF e Word |
| `VAZIAS` em `curriculo.js` | Lista de palavras vazias: tira as soltas, avisa as do meio da frase |
| `dicas.html` | Regras usadas e fontes |
| `log.html` + `log.js` | LOG com versão do código e da planilha |
| `privacidade.html` | Os dados ficam só no aparelho da pessoa |
| `comum.js` | Topo, rodapé, versões e `API_URL` |
| `apps-script/Codigo.gs` | Script da planilha (abas LOG, MANUAL e NOMES) |

## Ligar o LOG à planilha (opcional)

1. Na planilha: Extensões → Apps Script, cole `apps-script/Codigo.gs` e rode **executar**.
2. Implantar → Nova implantação → App da web → acesso **Qualquer pessoa**.
3. Cole a URL terminada em `/exec` na linha `API_URL` do `comum.js`.

Versão: site 0004 · planilha 0001

SHINO @CQCFODA
