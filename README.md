<p align="center">
<a href="https://stop-algebrico.vercel.app/"><picture>
  <source media="(max-width: 600px)" srcset="docs/capa-mob.png">
  <img src="docs/capa.png" alt="Stop Algébrico · Davi Cardoso · Abrir jogo" width="100%">
</picture></a>
</p>

<p align="center">
  <a href="https://stop-algebrico.vercel.app/"><strong>Jogar agora</strong></a> ·
  <a href="https://davicardosoprof.github.io/stop-algebrico/#como-jogar">Guia visual</a> ·
  <a href="https://davicardosoprof.github.io/stop-algebrico/">Apresentação</a>
</p>

## Duas rodadas, o mesmo quadro

Copie as expressões uma vez. A cada rodada, o **Stop Algébrico** sorteia novos valores para as letras. As equipes fazem as contas no papel. Quem termina primeiro grita **STOP!**

<picture>
  <source media="(max-width: 600px)" srcset="docs/celular.png">
  <img src="docs/rodada.png" alt="Primeira rodada do Stop com seis expressões, x igual a 1 e y igual a 4." width="100%">
</picture>

Na primeira rodada, **y − x** vale **4 − 1 = 3**. Na segunda, as duas letras valem 2. Antes de calcular tudo de novo, pergunte à turma **quais resultados vão aumentar e quais vão diminuir?**

<details>
<summary><strong>Comparar as duas rodadas e conferir as seis respostas</strong></summary>

| 1ª rodada · x = 1 e y = 4 | 2ª rodada · x = 2 e y = 2 |
| --- | --- |
| ![Primeira rodada com valores diferentes](public/guia/stop-play.webp) | ![Segunda rodada com x e y iguais a 2](public/guia/stop-second.webp) |

| Coluna | Expressão | 1ª rodada | 2ª rodada |
| :---: | :---: | ---: | ---: |
| A | y − x | 3 | 0 |
| B | 4x | 4 | 8 |
| C | y + 4 | 8 | 6 |
| D | 2y | 8 | 4 |
| E | 8y | 32 | 16 |
| F | x + 8 | 9 | 10 |

Os resultados aumentam apenas em **B** e **F**. Nessas colunas só aparece x, que passou de 1 para 2. Já na coluna A, o resultado é zero porque os dois valores ficaram iguais.

**Outra pista.** C e D deram 8 na primeira rodada. Peça à turma que explique por que essa coincidência desapareceu na segunda.

</details>

## Da primeira conta ao pódio

**Partida rápida** inicia o sorteio com duas equipes, quatro expressões, uma variável e cinco rodadas de 90 segundos. Para reproduzir o formato das imagens, escolha **Personalizar**, nível **Básico**, duas variáveis, seis expressões e três rodadas. O quadro e os números são sorteados.

<picture>
  <source media="(max-width: 600px)" srcset="docs/equipes-mob.png">
  <img src="docs/equipes.png" alt="Raposas, Pandas, Sapos, Tigres, Baleias e Corujas, seis dos vinte mascotes do Stop." width="100%">
</picture>

1. **Prepare o quadro.** Escolha os nomes, as cores e os mascotes. Toque em **Sortear expressões**. Peça à turma que reserve uma coluna por expressão e uma linha por rodada.
2. **Dê a largada.** Toque em **Sortear valores** ou **Sortear valor de x**. O tempo começa quando os números param de girar. Ao ouvir o primeiro grito de STOP, toque em **STOP!** ou pressione <kbd>Espaço</kbd>.
3. **Confira o cálculo.** Abra **Ver gabarito** e selecione **Uma por vez**. Ouça a explicação de uma equipe antes de tocar em **Revelar resolução**. Para conferir o quadro inteiro, use **Mostrar todas**.
4. **Registre os acertos.** Cada um vale dez pontos. Para corrigir o último lançamento, toque em **Desfazer**. Em **Próxima rodada**, o quadro continua na mesma ordem.
5. **Feche a partida.** Em **Ver pódio**, confira a classificação. **Exportar CSV** guarda os valores, as respostas, os acertos e os pontos de cada rodada. **Revanche** preserva equipes e regras e sorteia outro quadro.

<details>
<summary><strong>Ver a resolução de uma conta e o gabarito completo</strong></summary>

| Uma por vez | Mostrar todas |
| --- | --- |
| ![Substituição de y e x em uma diferença](docs/explicacao.png) | ![Gabarito das seis expressões](docs/gabarito.png) |

</details>

## Como ajustar o desafio

| Nível | O que observar | Exemplo |
| --- | --- | --- |
| **Básico** | Substituição e significado dos coeficientes | 4x |
| **Intermediário** | Ordem das operações e parênteses | 3(x + 2) |
| **Avançado** | Potências e produtos de expressões | (x − y)² |

Jogue individualmente ou com até 15 equipes. Escolha de uma a seis expressões, de uma a vinte rodadas e até duas variáveis. O lápis ao lado do nome da equipe abre a galeria com 20 mascotes e dez cores.

**Para trabalhar com inteiros**, ative **Sortear números negativos**. Se quiser que os resultados também possam ser negativos, desmarque **Apenas resultados naturais**. A opção **Incluir zero no sorteio** é independente.

## Som e controles

Na preparação, a música acompanha a investigação. O giro dos números anuncia a largada, os toques dos últimos cinco segundos avisam que o tempo está acabando e uma batida de martelo marca o STOP. O pódio tem uma fanfarra própria.

Abra **Música e efeitos** no alto-falante para testar o áudio. Os volumes são independentes. Para usar só os efeitos, reduza a música a zero.

| Tecla | Ação |
| --- | --- |
| <kbd>Espaço</kbd> | Encerrar o tempo da rodada. |
| <kbd>P</kbd> | Pausar ou retomar. A pausa esconde as expressões. |
| <kbd>←</kbd> <kbd>→</kbd> | Navegar pelo gabarito individual. |
| <kbd>M</kbd> | Desligar ou religar o som. |

**Antes da aula**, abra o jogo com internet, aguarde o carregamento e teste a reabertura sem rede. A turma só precisa de uma tela, papel e lápis. A partida fica salva no navegador, sem cadastro de alunos. Exporte o CSV antes de trocar de aparelho ou limpar os dados do site.

<details>
<summary><strong>Como funciona o código e como testar localmente</strong></summary>

A interface usa **Svelte 5** e **TypeScript**, com compilação pelo **Vite**. O [motor algébrico](src/game.ts) representa as expressões como árvores de operações. A mesma estrutura produz a expressão, a substituição e o resultado. O [sorteio animado](src/Draw.svelte) exibe os valores da rodada.

Use Node.js 24 e npm. Na raiz do projeto, execute

```sh
npm ci
npm run check
npm test
npm run dev
```

Para testar a versão de produção, encerre o servidor de desenvolvimento e execute

```sh
npm run build
npm run preview
```

O [script de uso offline](offline.mjs) prepara o cache na pasta `dist`. Abra o endereço da prévia, aguarde a primeira carga, desconecte a rede e recarregue a página.

[Testes do jogo](tests/game.test.ts) · [Testes de áudio](tests/audio.test.ts) · [Áudio](src/audio.ts) · [Armazenamento local](src/kit/io.ts)

Ícones [Lucide](https://lucide.dev/license) e fontes [Outfit](public/outfit-OFL.txt) e [Montserrat](public/montserrat-OFL.txt). As quatro trilhas e os cinco efeitos foram criados para o jogo com o Sound e são reproduzidos com Web Audio.

</details>

## Autoria e uso em aula

**[Davi Cardoso](https://github.com/DaviCardosoProf)** · Professor de Matemática em Campinas, SP<br>
[Portfólio](https://davicardosoprof.github.io/) · [Projetos](https://davicardosoprof.github.io/projetos/) · [Currículo](https://davicardosoprof.github.io/sobre/) · [Currículo em PDF](https://davicardosoprof.github.io/curriculo.pdf)

Você pode jogar, projetar a versão oficial em aula e compartilhar o link com outros professores. Para publicar uma adaptação ou reutilizar materiais protegidos, consulte os [termos de uso](public/direitos.txt). Os componentes de terceiros mantêm suas próprias licenças.

© 2026 Davi Cardoso. Todos os direitos reservados. [Licença](LICENSE) · [Como citar](CITATION.cff)

**Conheça também** &nbsp; [Show do Burrão](https://davicardosoprof.github.io/show-do-burrao/) &nbsp; · &nbsp; [Show do Burrão · Edição Matemática](https://davicardosoprof.github.io/show-do-burrao/matematica/)
