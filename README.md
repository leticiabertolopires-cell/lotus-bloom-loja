# Lotus Bloom: loja, montador e painel

Site em HTML, CSS e JavaScript puro, com Vite. Não usa React, e não precisa ser convertido.

## Rodar
`npm install` e `npm run dev` (porta 3000). Sem Firebase, abre em modo de demonstração e guarda tudo no navegador.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html`, `src/main.js`, `src/loja.css` | Loja, acompanhamento do pedido, login, planner e identidade |
| `public/montador.html`, `app.js`, `ponte.js` | Montador de caderno em 3D, aberto num iframe |
| `public/painel.html` | Painel do ateliê (início, pedidos, preços, estoque), aberto num iframe |
| `src/nuvem.js` | Login e banco. Lê `firebase-applet-config.json` da raiz |
| `src/precos.js` | Calcula os preços de venda da vitrine a partir do cadastro do painel |
| `firestore.rules` | Quem pode ler e gravar cada coisa |
| `public/miolos.js`, `public/miolos/` | Catálogo e páginas de amostra dos miolos |

## Banco (Firestore)
- `produtos`, `insumos`, `equipamentos`, `config`: só administradores.
- `pedidos`: qualquer pessoa cria; só administradores leem e alteram.
- `fotos`: imagem do caderno de cada pedido, com as mesmas permissões.
- `acompanhar`: cópia sem nome nem telefone, aberta com o código completo. Não pode ser listada.
- `vitrine/precos`: preços de venda, publicados pelo painel quando o cadastro muda.

## Regras do negócio
1. O cliente vê só preço de venda. Custo, margem e quantidade em estoque ficam no painel.
2. No Essencial, os adicionais são somados à parte. No Luxo, os itens inclusos não são cobrados por fora.
3. Item sem preço no cadastro aparece como "a consultar". Nunca inventar valor.
4. Com miolo pronto, a cor da folha não aparece. Ela só existe nas páginas livres.
5. O cliente não escolhe o diâmetro do wire-o: 3/4" até 140 folhas, 1" até 200 e 1.1/8" até 250.
6. Etapas: Novo, Em produção, Pronto para entrega, Entregue. O estoque baixa quando o pedido entra em produção.
7. O valor enviado pela loja é uma estimativa. O ateliê confirma antes de pedir o sinal de 50%.
8. O painel deve continuar com as telas e contas atuais. Não redesenhar sem pedido.

## Dados
O arquivo `dados-do-atelie.json` tem nomes de clientes e custos. Ele é importado pelo painel e nunca entra neste repositório.
