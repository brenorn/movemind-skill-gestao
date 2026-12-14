# MoveMind — Skills de Gestão com IA

Repositório oficial das **Skills e Prompts** da série **Gestão Descomplicada com IA**, apresentada pelo **Prof. Breno Peixoto Cortez** no canal **MoveMind** (`@movemindpro`).

Cada pasta corresponde a uma aula da série e contém:
- `SKILL.md` (formato padrão para agentes de IA: Claude Code, Codex, Gemini CLI e Antigravity)
- `prompt-copiar-colar.md` (versão pronta para colar diretamente no ChatGPT, Claude ou Gemini)
- `evals/evals.json` (casos de teste TDD `RED → GREEN` validando LGPD, zero alucinação e supervisão humana)

Além das aulas, incluímos a pasta [`skill-creator/`](./skill-creator/SKILL.md) para que os alunos possam criar, testar (`evals`) e evoluir suas próprias Skills personalizadas.

## Arquitetura Padrão das Skills (5 Blocos)
1. **Papel e Autoridade**
2. **Contexto da Empresa**
3. **Regras Inegociáveis e LGPD** (minimização de dados pessoais e proibição de expor CPF/dados sensíveis)
4. **Passo a Passo de Raciocínio**
5. **Formato de Saída e Checklist** (com revisão humana obrigatória antes da decisão)

## Validação TDD das Skills
```bash
node scripts/validar-skill-tdd.mjs cap1-01-feedback-corretivo
```
Para rodar também o comparativo comportamental ao vivo (`RED` sem skill vs `GREEN` com skill via CLI):
```bash
node scripts/validar-skill-tdd.mjs cap1-01-feedback-corretivo --comportamental
```

## Ecossistema MoveMind
- **Educação Corporativa e Mentoria:** [www.movemind.pro](https://www.movemind.pro)
- **Análise Comportamental + PDI:** [www.movemind.ia.br](https://www.movemind.ia.br)
- **YouTube:** [@movemindpro](https://youtube.com/@movemindpro)
