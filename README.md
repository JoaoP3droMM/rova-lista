# rova-lista

Lista **assinada** de publicadores confiáveis do [Rova Games](https://github.com/JoaoP3droMM): quem pode
distribuir jogos pelo Rova e com quais chaves. O Rova lê a lista deste repositório e só aceita o que
estiver aqui e com assinatura válida.

Este repositório **não hospeda jogos**. Ele guarda só dois arquivos pequenos:

| Arquivo | O que é |
|---|---|
| `publicadores.json` | a lista: quem são os publicadores, onde fica o catálogo de cada um e as chaves dele |
| `publicadores.json.sig` | a assinatura da lista, feita com a chave do Release do Rova |

Endereço que o Rova lê:
`https://raw.githubusercontent.com/JoaoP3droMM/rova-lista/main/publicadores.json`

## Como a confiança funciona

São duas camadas, cada uma com a sua chave:

1. **Quem pode publicar:** esta lista, assinada pela **chave do Release do Rova** (a mesma que assina as
   atualizações do app). Só o mantenedor do Rova tem essa chave.
2. **O que cada publicador publica:** o catálogo de cada publicador (`catalog.json`), assinado pela chave
   **do próprio publicador**, que está registrada nesta lista.

Na prática:

- Ter uma URL não dá confiança nenhuma. O Rova não tem campo para "adicionar provedor por endereço": só
  lê catálogos de quem está nesta lista.
- Estar na lista não basta. Se a assinatura do catálogo não for de uma chave ativa daquele publicador,
  dentro da validade, o Rova recusa o catálogo e mantém o último que conferiu.
- Cada arquivo baixado tem tamanho e SHA-256 conferidos contra o catálogo assinado antes de instalar.
- Os publicadores começam **desativados** no Rova: quem usa escolhe, nas Configurações, quais quer ver.

## O que entra na lista

Só publicadores de **conteúdo que eles têm o direito de distribuir**:

- jogos próprios (do próprio estúdio ou autor);
- jogos de licença livre ou de código aberto;
- obras em domínio público.

Cada jogo do catálogo declara a licença. Não entram, em hipótese nenhuma, repacks, cópias de jogos
comerciais ou fontes de terceiros que distribuam o que não é delas.

## Formato da lista

```json
{
  "protocol": "rova-publishers",
  "version": 1,
  "sequence": 1,
  "issuedAt": "2026-12-02T15:00:00Z",
  "publishers": [
    {
      "id": "exemplo-livres",
      "name": "Jogos livres de exemplo",
      "content": "Jogos de código aberto, com licença livre",
      "catalog": "https://exemplo.com/catalog.json",
      "homepage": "https://exemplo.com",
      "type": "rova-catalog/1",
      "keys": [
        { "id": "2026-1", "publicKey": "<Ed25519 crua, 32 bytes em base64>", "notBefore": null, "notAfter": "2027-12-31T00:00:00Z" }
      ]
    }
  ]
}
```

- `sequence` sobe a cada mudança. O Rova recusa uma lista com `sequence` menor que a última que aceitou:
  ninguém consegue trazer de volta uma lista antiga com uma chave que já foi revogada.
- `id`: minúsculas, números e hífen. `content`: o que o publicador distribui, em português.
- `type`: o tipo de catálogo. Um Rova que não conhece o tipo mostra o publicador como "não suportado" e
  não lê nada dele.
- `keys`: normalmente uma chave por vez; duas durante a troca (a nova entra, depois a velha é revogada).
  `notAfter` é a validade da chave.
- **Revogar** é marcar `"revoked": true` no publicador ou na chave, sem apagar a entrada. O catálogo
  guardado deixa de valer na hora; jogos já instalados continuam no PC de quem usa, sem atualizações.

## Formato da assinatura

```json
{ "v": 1, "keyId": "rova-release", "sha256": "<sha256 de publicadores.json, hex>", "sig": "<Ed25519, base64>" }
```

O texto assinado é `rova-publishers:v1\nrova-release\n<sha256>`. O `sha256` é dos **bytes exatos** de
`publicadores.json`: qualquer mudança no arquivo, até de espaço, invalida a assinatura.

Chave pública do Release do Rova:

```
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEA1MMsnizradqhu6GW5i1JmYVulOL5c0SJe9xyCVdfcJY=
-----END PUBLIC KEY-----
```

### Conferir à mão

Com o Node.js (18 ou mais novo), dentro de uma cópia deste repositório:

```js
// conferir.mjs: node conferir.mjs
import crypto from 'node:crypto';
import fs from 'node:fs';

const KEY = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEA1MMsnizradqhu6GW5i1JmYVulOL5c0SJe9xyCVdfcJY=
-----END PUBLIC KEY-----`;
const list = fs.readFileSync('publicadores.json');
const sig = JSON.parse(fs.readFileSync('publicadores.json.sig', 'utf8'));
const sha = crypto.createHash('sha256').update(list).digest('hex');
const ok = sha === sig.sha256 && crypto.verify(null, Buffer.from(`rova-publishers:v1\n${sig.keyId}\n${sha}`), KEY, Buffer.from(sig.sig, 'base64'));
console.log(ok ? 'Assinatura válida.' : 'Assinatura INVÁLIDA.');
```

## Como a lista é atualizada

Não edite aqui: mudanças feitas direto neste repositório quebram a assinatura e o Rova recusa a lista.
A lista é mantida no repositório do Rova, onde fica a chave do Release; um processo automático de lá
confere, assina e envia `publicadores.json` e `publicadores.json.sig` para cá. Os commits aparecem como
`github-actions[bot]`.

O GitHub guarda cópias dos arquivos por alguns minutos. Logo depois de uma mudança, o Rova pode ver a
lista e a assinatura de versões diferentes: nesse caso ele recusa, mantém a lista anterior e tenta de
novo na próxima sincronização.

## Quero distribuir meus jogos pelo Rova

Abra uma issue neste repositório com:

- quem você é e o link do seu site ou perfil;
- quais jogos quer distribuir e a licença de cada um;
- onde vai ficar o catálogo (qualquer servidor de arquivos estáticos com HTTPS serve);
- a sua chave pública Ed25519 (a privada fica só com você, nunca mande).

A decisão de incluir é do mantenedor do Rova.
