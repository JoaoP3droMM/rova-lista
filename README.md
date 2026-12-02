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

## De onde vem a lista

Não edite aqui. A lista é mantida no repositório do Rova (`distribuicao/publicadores.json`), onde fica a
chave do Release: um workflow de lá assina e envia `publicadores.json` e `publicadores.json.sig` para cá.
Para mudar (acrescentar, trocar chave ou revogar), a `sequence` sobe e a revogação é `"revoked": true`,
sem apagar a entrada.

O raw do GitHub guarda cópias por alguns minutos: logo depois de uma mudança, o Rova pode ver a lista e a
assinatura de versões diferentes, recusar e manter a anterior até a próxima sincronização.
