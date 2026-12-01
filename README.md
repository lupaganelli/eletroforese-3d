# Simulador 3D — Eletroforese de DNA em Gel de Agarose

Simulador interativo em 3D desenvolvido com **Three.js**, **TypeScript**, **Sass (SCSS)** e **Vite** para auxiliar aulas de Biologia (Ensino Médio e graduação introdutória) sobre **eletroforese de DNA em gel de agarose**.

## Sobre o experimento

A **eletroforese em gel de agarose** é uma técnica clássica de biologia molecular usada para separar fragmentos de DNA de acordo com o seu tamanho (medido em **pares de bases — pb**):

1. **Pipetagem nos poços**: as amostras de DNA misturadas a um corante de carregamento são aplicadas nos poços moldados no gel de agarose, que fica submerso em solução tampão condutora.
2. **Ligação da fonte elétrica (120 V)**: como a molécula de DNA possui **carga elétrica negativa** (devido aos grupos fosfato), ao ligar a fonte os fragmentos são repelidos pelo polo negativo (`–`) e atraídos em direção ao polo positivo (`+`).
3. **Migração através dos poros do gel**: a matriz de agarose funciona como uma peneira microscópica. **Fragmentos menores (200 pb)** atravessam os poros com facilidade e percorrem uma distância maior; **fragmentos maiores (1.200 pb)** sofrem mais resistência e ficam próximos aos poços.
4. **Luz UV / Azul e leitura das bandas**: sob iluminação UV/azul, as bandas de DNA tornam-se fluorescentes. Comparando as posições com o **DNA Ladder** (régua molecular de referência), é possível identificar que a **Amostra B** apresenta exatamente o mesmo perfil de bandas da **Cena (referência)**.

### Composição das raias no simulador

| Raia | Amostra           | Fragmentos (pb)   |
| ---- | ----------------- | ----------------- |
| 1    | Ladder (régua)    | 1.200 • 600 • 200 |
| 2    | Cena (referência) | 1.200 • 200       |
| 3    | Amostra A         | 600               |
| 4    | Amostra B         | 1.200 • 200       |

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
