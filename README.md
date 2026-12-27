# Stop Algébrico

[Jogar agora](https://stop-algebrico.vercel.app/) · [Experimentar uma conta](https://davicardosoprof.github.io/stop-algebrico/) · [Imprimir a atividade](https://davicardosoprof.github.io/materiais/#stop-algebrico)

![Rodada do Stop Algébrico com duas variáveis e seis expressões para resolver no papel](docs/rodada.png)

**O que muda quando x e y trocam de lugar?** Uma disputa para praticar o valor numérico de expressões algébricas e explicar as estratégias de cálculo. Basta uma tela, papel e lápis.

## Conduzir a partida

1. Escolha **Partida rápida** para começar com duas equipes, quatro expressões e 90 segundos. Em **Personalizar**, escolha de 1 a 15 equipes, de 1 a 6 expressões, nível e tempo. Os sinais dos valores sorteados e a permissão de resultados negativos são independentes.
2. Projete a rodada. A turma resolve no papel. **Pausar** esconde as contas. Quando alguém gritar STOP, pressione a barra de espaço ou toque em **STOP!**.
3. Abra o gabarito. Compare as substituições em conjunto ou revele uma de cada vez. Peça a uma equipe que explique como calculou.
4. Registre os acertos e use **Desfazer** se precisar corrigir um lançamento. Cada acerto vale dez pontos. Ao final, exporte o placar em CSV ou jogue uma revanche.

<img src="docs/gabarito.png" width="720" alt="Gabarito da mesma rodada com valores substituídos e resultados">

### Uma pergunta para o 8º ano

Imagine outra regra para a gincana. Cada acerto rende dez pontos e cada dica custa dois. Como representar a pontuação de uma equipe com cinco acertos e duas dicas?

<details><summary>Ver resolução e proposta de discussão</summary>

Com x acertos e y dicas, temos 10x − 2y. Para x = 5 e y = 2, a equipe recebe 50 − 4 = 46 pontos. Há outra combinação que produza 46? Essa variante vale para a discussão. No jogo, o placar conta apenas acertos.

</details>

## Como funciona

A interface usa Svelte 5, TypeScript e Vite. [O motor](src/game.ts) gera a rodada a partir de uma semente, usa a mesma árvore de operações para a expressão, a substituição e a resposta, e controla a transição entre fases. [Os testes](tests/game.test.ts) exercitam o gerador, a pontuação e o relógio.

A partida fica no IndexedDB do navegador. Se precisar trocar de aparelho, exporte o placar antes. Não há cadastro de alunos. Volte ao mesmo navegador e endereço para retomar a partida.

## Executar e testar

Use Node.js 24 e npm. Na raiz do projeto, rode os comandos abaixo.

```sh
npm ci
npm run check
npm test
npm run dev
```

Para verificar o uso sem rede, execute `npm run build` e depois `npm run preview`. Abra o endereço local, espere a primeira carga terminar, desconecte a rede e recarregue a página. O servidor de desenvolvimento não prepara o cache offline.

## Créditos

Davi Cardoso · Professor de Matemática · [Portfólio](https://davicardosoprof.github.io/)

Ícones [Lucide](https://lucide.dev/license). Fontes locais [Outfit](public/outfit-OFL.txt) e [Montserrat](public/montserrat-OFL.txt), sob a SIL Open Font License.
