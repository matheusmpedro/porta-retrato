# Porta-retrato TV

Slideshow das fotos de viagem na TV Samsung da sala, a partir de pastas do Google Drive.

**Como funciona:** as fotos ficam no Google Drive, numa pasta-mãe com uma subpasta por viagem. Um script gratuito do Google (Apps Script) lê essas pastas e entrega as fotos redimensionadas. Esta página é o player: mostra as fotos em tela cheia e é controlada pelo controle remoto da TV.

| Arquivo | O que é |
|---|---|
| `index.html` | Player V2 (a TV usa este) |
| `v2/index.html` | Cópia da V2 (o link de teste continua funcionando) |
| `v1/index.html` | Versão anterior, de reserva |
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

### 4. Abra
- O endereço de sempre já abre a V2: `https://matheusmpedro.github.io/porta-retrato/?s=ID_DA_IMPLANTACAO`.
- No teclado do computador, as setas e o Enter fazem o papel do controle remoto, e o Esc fecha o menu.

## Álbuns novos
1. Dentro da pasta-mãe, clique em **Novo › Pasta**. O nome da pasta é o nome do álbum no menu.
2. Coloque as fotos: no Google Fotos, **⋮ › Baixar tudo**, descompacte e arraste para a pasta. Pelo celular Android: selecione as fotos e toque em **Compartilhar › Drive**.
3. O álbum aparece no menu em até 10 minutos quando você recarregar a página, ou na hora se rodar `testar` antes. Só contam as fotos direto na pasta, e pastas vazias não aparecem.

---

## Controles
**No navegador da TV**, as setas do controle movem um cursor na tela e o OK clica:
- Mexa o cursor para aparecerem os botões **Anterior**, **Pausar**, **Próxima**, **Ocultar foto** e **Ajustes**. Eles somem sozinhos depois de 5 s.
- **Ocultar foto:** com uma foto na tela, ela sai da apresentação na hora. Com várias fotos (mosaico, parede, polaroids), clique depois na foto que quer tirar. Aparece um **Desfazer** por alguns segundos. A foto não é apagada do Drive: fica só escondida nesta TV, e dá para mostrar todas de novo em Ajustes › **Fotos ocultas**.
- No menu, clique numa linha (ou em ‹ ›) para mudar o valor, e clique em **Álbuns** para marcar ou desmarcar. **Fechar** aplica as mudanças, e clicar fora do menu também fecha.
- O número da versão aparece no topo do menu e na mensagem do início.

**No computador (e no futuro app instalado na TV)**, o teclado também funciona: ◀ ▶ trocam a foto, Enter pausa, ▲ abre os ajustes e Esc fecha.

## Ajustes (ficam salvos na TV)
- **Modo:**
  - **Uma foto** por vez.
  - **Mosaico:** de 2 a 6 fotos cobrindo a tela inteira, num layout sorteado. As fotos verticais vão para os espaços verticais.
  - **Parede de quadros:** de 3 a 6 fotos inteiras, sem corte, em molduras variadas (preta com passe-partout, carvalho, nogueira, dourada, branca, polaroid com legenda escrita à mão, alumínio e tela), numa parede que muda de cor, com luz de galeria. O arranjo varia entre linha, salão e grade, e nunca mostra menos de 3 fotos (num álbum pequeno, as fotos se repetem).
  - **Polaroids:** de 3 a 6 polaroids espalhadas e inclinadas, com a legenda escrita à mão, num fundo totalmente preto.
- **Tempo de cada tela** (mosaico, parede e polaroids): de 2 a 10 vezes o tempo por foto. O padrão é 5 vezes.
- **Tempo por foto:** de 5 s a 2 min.
- **Duração da transição:** de 0,5 s a 3 s.
- **Efeito:** dissolver, deslizar ou zoom lento.
- **Enquadramento** (modo uma foto): inteira com fundo desfocado, preencher a tela, ou inteira com bordas pretas.
- **Ordem:** por data (em que a foto foi tirada, misturando álbuns em ordem cronológica) ou aleatória.
- **Legenda:** marque o que aparece: **nome da foto**, **local** e **data**. O local vem do GPS da foto. Fotos de WhatsApp não têm GPS e mostram só a data, tirada do nome do arquivo.
  - **Nome da foto:** é o nome do arquivo no Drive. Para dar um título, renomeie a foto no Drive (botão direito › Renomear), por exemplo `Jantar no Navigli.jpg`. Nomes automáticos da câmera (`IMG_1234`, `20261104_100516`, `IMG-…-WA0007`) não aparecem, e números longos no fim do nome são ignorados. Numa foto, o nome aparece em destaque. No mosaico, aparece no canto de cada foto. Na parede, numa etiqueta de museu embaixo do quadro. Nas polaroids, escrito à mão.
- **Modo noturno:** **Escurecer a tela** (as fotos continuam passando, mais escuras) ou **Tela preta** (para de trocar e de baixar fotos), num horário de 21h a 1h até 6h a 8h. Mexer no controle acende a tela por 10 minutos. Para a TV desligar de verdade, use o timer da própria TV.
- **Álbuns:** marque um ou vários para misturar.

## Bom saber
- **Versões novas do player:** a página na TV se atualiza sozinha em até 15 minutos depois que uma versão nova é publicada no GitHub (a partir da 2.0.3).
- **Viagem nova:** crie uma subpasta na pasta-mãe e suba as fotos. Ela aparece no menu de álbuns em até meia hora, ou na hora se você recarregar a página.
- **Privacidade:** o link da TV, aquele com `?s=`, dá acesso às fotos das pastas, então não o publique. Esta página do GitHub não contém o endereço do script.
- **Nome do lugar:** é consultado no Google Maps na primeira vez que uma região aparece e fica guardado no script. Fotos tiradas a menos de 1 km umas das outras usam o mesmo nome.
- **Limite gratuito do Google:** cada foto é buscada de novo a cada volta. Com 10 s por foto e a TV ligada o dia inteiro, são cerca de 8.600 buscas por dia, dentro do limite (20 mil). O mosaico busca 5 vezes menos telas, mas cada tela tem várias fotos, então gasta parecido.
- **TV desligando sozinha:** Configurações › Geral › Solução Eco › Desligamento automático › Desligado.
- **Protetor de tela:** Configurações › Geral › Gerenciador do sistema › Tempo de proteção automática › Desligado.

## Próximas versões (v3)
- Corrigir o nome do lugar na legenda (as fotos de Milão aparecem sem local) e mostrar no `testar` se a foto tem GPS
- Guardar as fotos na TV (mais rápido, funciona sem internet, gasta menos do limite)
- App instalado na TV (abre pela lista de apps, não deixa o protetor de tela entrar, teclas do controle funcionam direto)
- Depois: trocar de álbum pelo celular, relógio na tela, vídeos curtos
