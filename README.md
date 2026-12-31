# Currículo DEZ

Site grátis que transforma estudos e experiências em um currículo simples, em PDF ou Word. Sem cadastro, sem biblioteca, sem propaganda.

| Arquivo | O que faz |
|---|---|
| `index.html` + `curriculo.js` | Formulário em 5 passos, prévia, checagem, comparação com a vaga e Word |
| `pdf.js` | Gera o PDF no aparelho, sem biblioteca |
| `contato.html` | Mensagens para a aba CONTATO |
| `admin.html` + `admin.js` | Painel: ADMIN vê e corrige contatos; SUPREME também exclui; cada um troca a própria senha |
| `profissoes.html` + `profissoes.js` | 140 profissões e trabalhos com texto pronto, que pode ir para o rascunho |
| `entrevista.html` | 60 perguntas de entrevista |
| `erros.html` | 50 erros comuns de currículo, com o jeito certo |
| `dicas.html`, `privacidade.html` | Dicas com fontes e privacidade. O LOG fica só na planilha |
| `comum.js` | Topo, rodapé, versões e `API_URL` |
| `app.webmanifest`, `sw.js`, `icones/` | App instalável; ao mudar a versão, troque também o número em `sw.js` |
| `CNAME` | Domínio próprio: curriculodez.com.br |
| `og-logo.jpg` | Imagem que aparece ao enviar o link |
| `apps-script/Codigo.gs` | Script da planilha |

Palavras vazias: lista `VAZIAS` em `curriculo.js`.

## Ligar à planilha

1. Na planilha: Extensões → Apps Script, cole `apps-script/Codigo.gs` e rode **executar**.
2. Digite as senhas na aba KEY, coluna B, e rode `executar`: elas ficam embaralhadas entre `##`.
3. Implantar → Nova implantação → App da web → executar como **Eu**, acesso **Qualquer pessoa**.
4. Cole a URL terminada em `/exec` na linha `API_URL` do `comum.js`.

Sem a `API_URL`, o site funciona, mas não guarda dados, e Contato e Entrar ficam escondidos.

Versão: site 0026 · planilha 0006

SHINO @CQCFODA
