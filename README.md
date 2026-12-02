# Simulador 3D — Eletroforese de DNA em Gel de Agarose

Simulador interativo em 3D desenvolvido com **Three.js**, **TypeScript**, **Sass (SCSS)** e **Vite** para auxiliar aulas de Biologia (Ensino Médio e graduação introdutória) sobre **eletroforese de DNA em gel de agarose**.

## Sobre o experimento

A **eletroforese em gel de agarose** é uma técnica clássica de biologia molecular usada para separar fragmentos de DNA de acordo com o seu tamanho (medido em **pares de bases — pb**):

1. **Pipetagem nos poços**: as amostras de DNA misturadas a um corante de carregamento são aplicadas nos poços moldados no gel de agarose, que fica submerso em solução tampão condutora.
2. **Ligação da fonte elétrica (120 V)**: como a molécula de DNA possui **carga elétrica negativa** (devido aos grupos fosfato), ao ligar a fonte os fragmentos são repelidos pelo polo negativo (`–`) e atraídos em direção ao polo positivo (`+`).
3. **Migração através dos poros do gel**: a matriz de agarose funciona como uma peneira microscópica. **Fragmentos menores (150 pb)** atravessam os poros com facilidade e percorrem uma distância maior; **fragmentos maiores (1.500 pb)** sofrem mais resistência e ficam próximos aos poços.
4. **Luz UV / Azul e identificação do culpado**: sob iluminação UV/azul, as bandas de DNA tornam-se fluorescentes. Comparando as posições de todas as bandas com o **DNA Ladder** (régua molecular de referência com 5 tamanhos: `1.500`, `1.000`, `600`, `350` e `150 pb`) e com a **Cena do crime**, os alunos podem investigar qual dos três suspeitos possui exatamente o mesmo perfil genético.

### Composição das raias no simulador (gabarito para o professor)

| Raia | Amostra        | Fragmentos (pb)                 |
| ---- | -------------- | ------------------------------- |
| 1    | Ladder (régua) | 1.500 • 1.000 • 600 • 350 • 150 |
| 2    | Cena do crime  | 1.500 • 600 • 150               |
| 3    | Suspeito A     | 1.500 • 1.000 • 350             |
| 4    | Suspeito B     | 1.500 • 600 • 150 _(coincide)_  |
| 5    | Suspeito C     | 1.000 • 600 • 150               |

## Funcionalidades

- Pipeline sequencial em 4 etapas: **Pipetar → Ligar Fonte → Corrida no Gel → Luz UV e Leitura**
- Câmera guiada automática por etapa (muda para **Câmera Livre** automaticamente ao arrastar com o mouse)
- Modo **Loop** contínuo para projeção em sala de aula
- Acessibilidade **WCAG 2.1 A/AA** (landmarks semânticos, `aria-live`, `role="progressbar"`, suporte a `prefers-reduced-motion`, foco visível e auditoria automatizada com `axe-core`)
- Atalhos de teclado: `Espaço` (Iniciar/Pausar), `R` (Reiniciar), `L` (Loop), `1`–`4` (Ir direto para a etapa)

## Como executar localmente

### Pré-requisitos

- [Bun](https://bun.sh/) instalado (`bun --version`)

### Instalação e servidor de desenvolvimento

```bash
bun install
bun run dev
```

Abra no navegador o endereço exibido no terminal (por padrão `http://localhost:5173/`).

### Outros comandos úteis

```bash
bun run check       # Verifica linting, formatação e imports (Biome)
bun run check:fix   # Formata e aplica correções automáticas (Biome)
bun test            # Roda testes estruturais + auditoria WCAG 2.1 A/AA (axe-core)
bun run typecheck   # Verifica tipos TypeScript (tsc --noEmit)
bun run build       # Typecheck + build de produção em dist/
bun run preview     # Visualiza localmente o build de produção
```

## Deploy no GitHub Pages

O workflow em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) executa automaticamente `bun run check`, `bun test` e `bun run build` a cada push na branch `main` e publica a pasta `dist/` no GitHub Pages.

No repositório do GitHub, basta ativar **Settings → Pages → Source: GitHub Actions**.

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [`LICENSE`](LICENSE) para mais detalhes.
