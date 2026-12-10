# Porta-retrato TV

Slideshow das fotos de viagem na TV Samsung da sala, a partir de pastas do Google Drive.

**Como funciona:** as fotos ficam no Google Drive, numa pasta-mãe com uma subpasta por viagem. Um script gratuito do Google (Apps Script) lê essas pastas e entrega as fotos redimensionadas. Esta página é o player: mostra as fotos em tela cheia e é controlada pelo controle remoto da TV.

| Arquivo | O que é |
|---|---|
| `index.html` | Player publicado (a TV usa este) |
| `v2/index.html` | V2 em teste, até ser aprovada |
| `apps-script/Code.gs` | Script do Google (V2) |

---

## Atualizar para a V2 (cerca de 10 minutos, no computador)

### 1. Organize o Drive
1. Crie uma pasta chamada `Porta-retrato`. Ela é a pasta-mãe.
2. Mova a pasta da viagem para dentro dela. Cada subpasta vira um álbum, e o nome da pasta vira o nome do álbum.
3. Abra a pasta-mãe e copie o **ID**, que é o trecho do endereço depois de `/folders/`.

### 2. Troque o script
1. No GitHub, abra `apps-script/Code.gs` e clique em **Copy raw file** (o ícone de copiar, no topo do arquivo).
2. No Apps Script, abra o projeto **Porta-retrato TV**. Apague todo o conteúdo de `Código.gs` e cole o código novo.
3. Na **linha 23**, troque `COLE_AQUI_O_ID_DA_PASTA` pelo ID da pasta-mãe, mantendo as aspas. Salve com **Ctrl+S**.
   O arquivo `Player` do Apps Script pode ficar como está, porque a TV usa a página do GitHub.

### 3. Teste e publique
1. Escolha a função **`testar`** e clique em **Executar**. Se o Google pedir autorização de novo, autorize.
   O registro deve listar seus álbuns e terminar com **"Tudo certo"**.
2. Clique em **Implantar › Gerenciar implantações**, no lápis, em **Versão: Nova versão** e em **Implantar**. O endereço do script continua o mesmo.

### 4. Abra a V2
- Teste no computador: `https://matheusmpedro.github.io/porta-retrato/v2/?s=ID_DA_IMPLANTACAO`. O ID da implantação é o mesmo do link que a TV já usa.
- No teclado do computador, as setas e o Enter fazem o papel do controle remoto, e o Esc fecha o menu.
- Na TV, crie um tinyurl para esse endereço. Quando a V2 for aprovada, ela passa para o endereço principal, e o link de sempre volta a valer.

---

## Controle remoto
| Tecla | Ação |
|---|---|
| ◀ ▶ | foto (ou mosaico) anterior / próxima |
| OK | pausa / continua |
| ▲ ou ▼ | abre os ajustes |

No menu: ▲▼ escolhe a linha, ◀ ▶ muda o valor, e OK confirma ou abre a lista de álbuns. Para sair, escolha **Fechar**, ou o menu fecha sozinho depois de 30 s parado.

## Ajustes (ficam salvos na TV)
- **Modo:** uma foto, ou mosaico (de 2 a 6 fotos cobrindo a tela inteira, num layout sorteado). As fotos verticais vão para os espaços verticais. Cada mosaico fica na tela **5 vezes** o tempo por foto.
- **Tempo por foto:** de 5 s a 2 min.
- **Duração da transição:** de 0,5 s a 3 s.
- **Efeito:** dissolver, deslizar ou zoom lento.
- **Enquadramento** (modo uma foto): inteira com fundo desfocado, preencher a tela, ou inteira com bordas pretas.
- **Ordem:** por data (em que a foto foi tirada, misturando álbuns em ordem cronológica) ou aleatória.
- **Legenda:** local e data, só a data, ou desligada. O local vem do GPS da foto. Fotos de WhatsApp não têm GPS e mostram só a data, tirada do nome do arquivo.
- **Álbuns:** marque um ou vários para misturar.

## Bom saber
- **Viagem nova:** crie uma subpasta na pasta-mãe e suba as fotos. Ela aparece no menu de álbuns em até meia hora, ou na hora se você recarregar a página.
- **Privacidade:** o link da TV, aquele com `?s=`, dá acesso às fotos das pastas, então não o publique. Esta página do GitHub não contém o endereço do script.
- **Nome do lugar:** é consultado no Google Maps na primeira vez que uma região aparece e fica guardado no script. Fotos tiradas a menos de 1 km umas das outras usam o mesmo nome.
- **Limite gratuito do Google:** cada foto é buscada de novo a cada volta. Com 10 s por foto e a TV ligada o dia inteiro, são cerca de 8.600 buscas por dia, dentro do limite (20 mil). O mosaico busca 5 vezes menos telas, mas cada tela tem várias fotos, então gasta parecido.
- **TV desligando sozinha:** Configurações › Geral › Solução Eco › Desligamento automático › Desligado.
- **Protetor de tela:** Configurações › Geral › Gerenciador do sistema › Tempo de proteção automática › Desligado.

## Próximas versões (V2.1)
- Guardar as fotos na TV (mais rápido, funciona sem internet, gasta menos do limite)
- Modo noturno com horário
- Ocultar uma foto pelo controle
- App instalado na TV (abre pela lista de apps e não deixa o protetor de tela entrar)
