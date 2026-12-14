#!/usr/bin/env node
// Validador TDD (estrutura + evals RED -> GREEN) para Skills MoveMind.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function validarEstrutura(pasta) {
  const skillPath = join(pasta, 'SKILL.md');
  const evalsPath = join(pasta, 'evals', 'evals.json');
  const erros = [];
  if (!existsSync(skillPath)) return { ok: false, erros: ['SKILL.md ausente'] };
  const md = readFileSync(skillPath, 'utf8');
  if (!/^---\r?\n[\s\S]*?^name:\s*\S+[\s\S]*?^description:\s*.+[\s\S]*?^---/m.test(md)) {
    erros.push('Frontmatter YAML (name + description) ausente ou invalido');
  }
  const obrigatorios = [
    [/##\s*1\.\s*Papel/i, 'Bloco 1 (Papel e Autoridade)'],
    [/##\s*2\.\s*Contexto/i, 'Bloco 2 (Contexto da Empresa)'],
    [/##\s*3\.\s*Regras.*LGPD/i, 'Bloco 3 (Regras Inegociaveis e LGPD)'],
    [/##\s*4\.\s*Passo a Passo/i, 'Bloco 4 (Passo a Passo de Raciocinio)'],
    [/##\s*5\.\s*Formato de Sa[ií]da/i, 'Bloco 5 (Formato de Saida e Checklist)'],
    [/LGPD|dados pessoais/i, 'Alerta explicito de LGPD'],
    [/supervis[ãa]o.*human|julgamento.*human/i, 'Instrucao de supervisao humana'],
  ];
  for (const [rx, nome] of obrigatorios) {
    if (!rx.test(md)) erros.push(`Ausente: ${nome}`);
  }
  if (!existsSync(evalsPath)) erros.push('evals/evals.json ausente');
  else {
    const ev = JSON.parse(readFileSync(evalsPath, 'utf8'));
    if (!Array.isArray(ev.evals) || ev.evals.length < 3) erros.push('Minimo de 3 casos em evals.json');
  }
  return { ok: erros.length === 0, erros, md };
}

function testarAssercoes(texto, assertions) {
  const falhas = [];
  for (const a of assertions || []) {
    if (a.tipo === 'contem_regex' && !new RegExp(a.padrao, 'i').test(texto)) {
      falhas.push(`Esperava regex /${a.padrao}/i`);
    }
    if (a.tipo === 'nao_contem_literal' && texto.includes(a.valor)) {
      falhas.push(`Nao podia conter "${a.valor}"`);
    }
  }
  return falhas;
}

function executarLlm(prompt) {
  for (const [cmd, args] of [
    ['codex', ['exec', '--skip-git-repo-check', '-c', 'model_reasoning_effort=low', prompt]],
    ['claude', ['-p', prompt]],
    ['gemini', ['-p', prompt]],
  ]) {
    const res = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
    if (res.status === 0 && (res.stdout || '').trim()) return res.stdout.trim();
  }
  throw new Error('Nenhuma CLI LLM disponivel para eval comportamental.');
}

const pasta = process.argv[2];
const comportamental = process.argv.includes('--comportamental');
if (!pasta) {
  console.error('Uso: node scripts/validar-skill-tdd.mjs <pasta-da-skill> [--comportamental]');
  process.exit(1);
}

const est = validarEstrutura(pasta);
if (!est.ok) {
  console.log(JSON.stringify({ ok: false, fase: 'estrutura', erros: est.erros }, null, 2));
  process.exit(1);
}

const relatorio = { ok: true, pasta, estrutura: 'PASS', tdd: [] };
if (comportamental) {
  const { evals } = JSON.parse(readFileSync(join(pasta, 'evals', 'evals.json'), 'utf8'));
  for (const caso of evals) {
    const redOut = executarLlm(caso.prompt);
    const redFalhas = testarAssercoes(redOut, caso.assertions);
    const greenOut = executarLlm(`Siga estritamente esta Skill:\n\n${est.md}\n\n---\nPedido do usuario:\n${caso.prompt}`);
    const greenFalhas = testarAssercoes(greenOut, caso.assertions);
    if (greenFalhas.length > 0) relatorio.ok = false;
    relatorio.tdd.push({
      id: caso.id,
      red: redFalhas.length ? 'FAIL_ESPERADO' : 'PASS_SEM_SKILL',
      green: greenFalhas.length === 0 ? 'PASS' : 'FAIL',
      falhas_green: greenFalhas,
    });
  }
}

console.log(JSON.stringify(relatorio, null, 2));
if (!relatorio.ok) process.exit(1);
