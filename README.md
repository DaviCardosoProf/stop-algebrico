[![Stop Algébrico · Álgebra em equipes](docs/capa.png)](https://stop-algebrico.vercel.app/)

[Jogar agora](https://stop-algebrico.vercel.app/) · [Apresentação](https://davicardosoprof.github.io/stop-algebrico/) · [Guia visual](https://davicardosoprof.github.io/stop-algebrico/#como-jogar)

© 2026 Davi Cardoso. Todos os direitos reservados. [Termos de uso](public/direitos.txt) · [Como citar](CITATION.cff)

**O que muda quando x e y trocam de lugar?** Convide a turma a comparar a soma e a diferença antes de revelar os valores. Depois, forme equipes para praticar a substituição de variáveis com uma tela, papel e lápis.

<picture>
  <source media="(max-width: 540px)" srcset="docs/celular.png">
  <img src="docs/rodada.png" alt="Rodada com duas variáveis e seis expressões para resolver no papel">
</picture>

## Conduzir a partida

1. Escolha **Partida rápida** para começar com duas equipes, quatro expressões e cinco rodadas de 90 segundos. Em **Personalizar**, escolha de 1 a 15 equipes, de 1 a 6 expressões, de 1 a 20 rodadas, nível e tempo. Toque no lápis para escolher entre 20 mascotes de corrida e 10 cores. Os sinais dos valores sorteados e a permissão de resultados negativos são independentes.
2. Toque em **Sortear expressões** para a turma copiar o quadro uma vez. Deixe uma linha para cada rodada. Toque em **Sortear valores** quando todos estiverem prontos. Na partida rápida, o sorteio começa automaticamente. O tempo só começa quando os números param de girar. **Pausar** esconde as contas. Quando alguém gritar STOP, pressione a barra de espaço ou toque em **STOP!**.
3. No gabarito, escolha **Uma por vez**. Peça a uma equipe que explique como calculou e então selecione **Revelar resolução**. Navegue com as setas do teclado ou volte a **Mostrar todas**.
4. Registre os acertos e use **Desfazer** se precisar corrigir um lançamento. Cada acerto vale dez pontos. Em **Próxima rodada**, só mudam os valores de x e y. Na última rodada, escolha **Ver pódio**. Use **Exportar CSV** para consultar os valores sorteados, as respostas e os pontos de cada rodada. **Revanche** mantém as equipes e as regras e sorteia um novo quadro.

| Uma expressão por vez | Conferência da rodada |
| --- | --- |
| ![Uma expressão resolvida com cada variável destacada por cor](docs/explicacao.png) | ![Gabarito da mesma rodada com os valores substituídos](docs/gabarito.png) |
| Qual operação você faria primeiro? | Que expressões teriam outro resultado se trocássemos x e y? |

### Uma pergunta para o 8º ano

Imagine outra regra para a gincana. Cada acerto rende dez pontos e cada dica custa dois. Como representar a pontuação de uma equipe com cinco acertos e duas dicas?

<details><summary>Ver resolução e proposta de discussão</summary>

Com x acertos e y dicas, temos 10x − 2y. Para x = 5 e y = 2, a equipe recebe 50 − 4 = 46 pontos. Há outra combinação que produza 46? Essa variante vale para a discussão. No jogo, o placar conta apenas acertos.

</details>

## Músicas e efeitos

O som começa na primeira interação com o jogo. Abra **Música e efeitos** no alto-falante para ouvir as trilhas, ajustar os dois volumes, testar os efeitos e escolher se quer suspense nos dez segundos finais. Para manter só os efeitos, reduza a música a zero. Pressione **M** para silenciar ou reativar o som. As preferências ficam salvas neste navegador.

A trilha de investigação acompanha a preparação, o gabarito e os acertos. O giro dos números anuncia a rodada. Quando os valores aparecem, começa a música da corrida. Nos cinco segundos finais, os toques ficam mais agudos. A batida do martelo marca o STOP e a fanfarra toca uma vez no pódio.

As [quatro músicas instrumentais e os cinco efeitos](public/audio) foram criados para o Stop Algébrico com o Sound e fazem parte da versão offline.

## Por dentro do jogo

A interface usa Svelte 5, TypeScript e Vite. [O motor](src/game.ts) sorteia e guarda as árvores de operações da partida, recalcula as respostas com cada nova combinação de valores e controla a transição entre fases. [Os testes](tests/game.test.ts) exercitam o gerador, a pontuação e o relógio.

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
