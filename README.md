# Publicadores do Rova

A lista de **publicadores confiáveis** do Rova Downloads: quem pode distribuir jogos pelo Rova Games e
com quais chaves. O Rova baixa `publicadores.json` daqui e só aceita a lista se `publicadores.json.sig`
for uma assinatura válida da **chave do Release do Rova** (a mesma que assina as atualizações do app).

- Endereço que o Rova lê: `https://raw.githubusercontent.com/JoaoP3droMM/rova-publicadores/main/publicadores.json`
- Protocolo completo (lista, catálogo, assinaturas, instalação): `docs/PROTOCOLO-DISTRIBUICAO.md` no Rova.

## O que entra na lista

Só publicadores de **conteúdo próprio, livre ou de domínio público**, com a licença de cada jogo no
catálogo. Cada publicador assina o próprio catálogo com a chave dele; estar na lista não faz o Rova
aceitar um catálogo com assinatura errada.

## Como mudar a lista

1. Edite `publicadores.json` e **aumente `sequence`** (o Rova recusa lista com número menor que a que já
   aceitou, e a assinatura daqui recusa número igual: é o que impede trazer de volta uma lista antiga).
2. Para revogar, marque `"revoked": true` no publicador ou na chave dele; não apague a entrada.
3. Ao enviar para `main`, o workflow **Assinar a lista** assina com o segredo `ROVA_RELEASE_KEY` e grava
   `publicadores.json.sig`.

O raw do GitHub guarda cópias por alguns minutos: logo depois de uma mudança, o Rova pode ver a lista e a
assinatura de versões diferentes, recusar e manter a anterior até a próxima sincronização.
