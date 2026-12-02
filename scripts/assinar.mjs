#!/usr/bin/env node
/**
 * Assina a lista de publicadores com a chave do Release do Rova (a mesma do atualizador do app).
 *
 *   ROVA_RELEASE_KEY="$(cat chave.pem)" node scripts/assinar.mjs publicadores.json <sequência da lista já assinada>
 *
 * Grava publicadores.json.sig no formato que o Rova confere (sistema/core/distribution/trust.js no Rova):
 * { v, keyId: "rova-release", sha256, sig }, assinando "rova-publishers:v1\nrova-release\n<sha256>".
 * Recusa assinar se a sequência não subiu: reenviar uma lista antiga com o mesmo número poderia desfazer
 * uma revogação.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';

const PREFIX = 'rova-publishers:v1';
const KEY_ID = 'rova-release';
// Chave pública do Release que está no Rova: assinar com outra daria uma lista que nenhum Rova aceita.
const RELEASE_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEA1MMsnizradqhu6GW5i1JmYVulOL5c0SJe9xyCVdfcJY=
-----END PUBLIC KEY-----`;
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

const [file, previousArg] = process.argv.slice(2);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!file) stop('Uso: node scripts/assinar.mjs publicadores.json <sequência anterior>');
const pem = process.env.ROVA_RELEASE_KEY?.trim();
if (!pem) stop('ROVA_RELEASE_KEY não definida (segredo do repositório).');

const bytes = fs.readFileSync(file);
let doc;
try {
  doc = JSON.parse(bytes.toString('utf8'));
} catch {
  stop('publicadores.json não é JSON válido.');
}
if (doc.protocol !== 'rova-publishers' || doc.version !== 1) stop('"protocol" tem de ser "rova-publishers" e "version" 1.');
if (!Number.isSafeInteger(doc.sequence) || doc.sequence < 1) stop('"sequence" tem de ser um inteiro a partir de 1.');
const previous = Number(previousArg ?? 0) || 0;
if (doc.sequence <= previous) stop(`"sequence" (${doc.sequence}) tem de ser maior que a da lista já assinada (${previous}).`);
if (!Array.isArray(doc.publishers)) stop('"publishers" tem de ser uma lista.');
const ids = new Set();
for (const p of doc.publishers) {
  if (!ID.test(String(p?.id)) || ids.has(p.id)) stop(`publicador com id inválido ou repetido: ${p?.id}`);
  ids.add(p.id);
  if (!/^https:\/\//.test(String(p.catalog))) stop(`${p.id}: "catalog" tem de ser HTTPS.`);
  if (!p.content || !p.name) stop(`${p.id}: "name" e "content" são obrigatórios.`);
  if (!Array.isArray(p.keys) || !p.keys.length) stop(`${p.id}: sem chave.`);
  for (const k of p.keys) if (Buffer.from(String(k.publicKey), 'base64').length !== 32) stop(`${p.id}: chave "${k.id}" não é Ed25519 (32 bytes em base64).`);
}

const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
const message = Buffer.from(`${PREFIX}\n${KEY_ID}\n${sha256}`);
const sig = crypto.sign(null, message, crypto.createPrivateKey(pem)).toString('base64');
if (!crypto.verify(null, message, crypto.createPublicKey(RELEASE_PUBLIC_KEY), Buffer.from(sig, 'base64'))) {
  stop('A chave usada não é a do Release do Rova. Nada foi gravado.');
}
fs.writeFileSync(`${file}.sig`, `${JSON.stringify({ v: 1, keyId: KEY_ID, sha256, sig }, null, 2)}\n`);
console.log(`Lista #${doc.sequence} assinada: ${doc.publishers.length} publicador(es).`);
