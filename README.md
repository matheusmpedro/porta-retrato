[LEIAME.md](https://github.com/user-attachments/files/36161294/LEIAME.md)
# Porta-retrato TV — V1

Slideshow em tela cheia das fotos de uma viagem, na TV Samsung da sala.

**Como funciona:** as fotos ficam numa pasta do seu Google Drive. Um script do Google (Apps Script, gratuito) lê essa pasta e entrega as fotos redimensionadas para a TV. O player mostra as fotos em loop, com transição suave e fundo desfocado nas fotos verticais.

A pasta continua privada. O script só entrega imagens dessa pasta.

Arquivos:
- `Code.gs` é o script que lê o Drive.
- `Player.html` é a tela do slideshow.

---

## Passo a passo (cerca de 15 minutos, no computador)

### 1. Coloque as fotos no Drive
1. No Google Fotos, abra o álbum da viagem, toque em **⋮** e depois em **Baixar tudo**. Descompacte o .zip.
2. No Google Drive, crie uma pasta (ex.: `TV · Itália 2026`) e suba as fotos. Vídeos são ignorados. Fotos HEIC do iPhone funcionam.
3. Abra a pasta e copie o **ID** dela, que é o trecho do endereço depois de `/folders/`:
   `https://drive.google.com/drive/folders/`**`1AbCdEfGh...`**

### 2. Crie o script
1. Acesse **script.google.com**, clique em **Novo projeto** e renomeie o projeto para `Porta-retrato TV`.
2. Apague o conteúdo de `Código.gs` e cole o conteúdo de **`Code.gs`**.
3. Na **linha 18**, troque `COLE_AQUI_O_ID_DA_PASTA` pelo ID da pasta, mantendo as aspas.
4. Clique no **+** ao lado de *Arquivos*, escolha **HTML** e dê o nome **`Player`**, exatamente assim. Apague o conteúdo e cole o de **`Player.html`**.
5. Clique no **+** ao lado de *Serviços*, escolha **Drive API** e clique em **Adicionar**.
6. Salve com **Ctrl+S**.

### 3. Teste e autorize
1. No menu de funções no topo, escolha **`testar`** e clique em **Executar**.
2. O Google pede autorização. Vai aparecer *"O Google não verificou este app"*. Clique em **Avançado** e depois em **Acessar Porta-retrato TV**. É normal, porque o app é seu.
3. O registro de execução deve terminar com **"Tudo certo"**. Se não terminar, a mensagem diz o que falta.

### 4. Publique
1. Clique em **Implantar**, depois em **Nova implantação**, depois na engrenagem, e escolha **App da Web**.
2. Em **Executar como**, escolha **Eu**. Em **Quem pode acessar**, escolha **Qualquer pessoa**.
3. Clique em **Implantar** e copie a URL que termina em **`/exec`**.
4. Abra essa URL no computador para conferir o slideshow.

### 5. Abra na TV (pela página no GitHub)
O link direto do Google é pesado demais para o navegador da TV, que é de 2019, e estoura o tempo de carregamento. Por isso a TV abre o player numa página simples, que busca as fotos direto no script.
1. Entre no **github.com** (crie uma conta, se ainda não tiver). Clique em **+ › New repository**, dê o nome `porta-retrato`, deixe **Public** e clique em **Create repository**.
2. Clique em **uploading an existing file**, arraste o **`index.html`** e clique em **Commit changes**.
3. Vá em **Settings › Pages**. Em *Branch*, escolha **main** e **/ (root)** e clique em **Save**. Em cerca de 1 minuto aparece o endereço `https://SEU-USUARIO.github.io/porta-retrato/`.
4. O link da TV é esse endereço seguido de `?s=` e do ID da implantação (o trecho entre `/s/` e `/exec` na URL do script):
   `https://SEU-USUARIO.github.io/porta-retrato/?s=ID_DA_IMPLANTACAO`
   A página no GitHub é pública, mas não contém o endereço do script: ele só aparece no link da TV.
5. Encurte esse link (ex.: tinyurl.com) e abra no app **Internet** da TV.
2. Desligue o desligamento automático da TV, senão ela apaga depois de algumas horas sem uso do controle: **Configurações › Geral › Solução Eco › Desligamento automático › Desligado**. O nome do menu pode variar um pouco.
3. Se aparecer um protetor de tela: **Configurações › Geral › Gerenciador do sistema › Tempo de proteção automática › Desligado**.

---

## Controles
| Controle remoto | Ação |
|---|---|
| ◀ ▶ | foto anterior / próxima |
| OK | pausa / continua |

**Ajustes provisórios pela URL** (até a tela de ajustes da V2): acrescente ao final do link
- `?intervalo=15` para mudar os segundos por foto (o padrão é 10)
- `?aleatorio=1` para embaralhar a ordem (o padrão é a ordem dos nomes dos arquivos, que costuma ser a ordem das fotos)
- os dois juntos: `?intervalo=15&aleatorio=1`

## Bom saber
- **Trocar a viagem:** o mais simples é trocar as fotos dentro da mesma pasta. Elas aparecem sozinhas em cerca de meia hora, ou na hora se você recarregar a página. Se trocar o ID na linha 18, publique uma nova versão (item abaixo).
- **Mudou o código?** Vá em **Implantar › Gerenciar implantações**, clique no lápis, escolha **Nova versão** e clique em **Implantar**. A URL continua a mesma.
- **Privacidade:** quem tiver o link vê as fotos dessa pasta, e só dela. Não publique o link.
- **Faixa cinza no topo:** aparece só no link direto do Google. A página do GitHub e o app instalado não têm a faixa.
- **Limite gratuito:** cada foto é buscada de novo a cada volta. Com 10 s por foto e a TV ligada o dia inteiro, são cerca de 8.600 buscas por dia, dentro do limite gratuito do Google (20 mil). Evite intervalos abaixo de 5 s.

---

## Próxima etapa: app instalado na TV
A UN55RU7100 é de 2019, com sistema Tizen 5.0, e aceita instalar apps próprios em modo desenvolvedor. Ganhos:
- abre direto pela lista de apps da TV
- tela cheia, sem a faixa do Google
- impede o protetor de tela de entrar

O mesmo `Player.html` vira o app: basta preencher `URL_DO_SCRIPT` com a URL `/exec`. Para instalar, é preciso o Tizen Studio no computador, um certificado Samsung (gratuito) e o modo desenvolvedor ligado na TV.

## V2 (anotado)
- Tela de ajustes no próprio app, com o tempo de cada foto e a ordem
- Misturar álbuns (várias pastas ao mesmo tempo)
- Enquadramento: foto inteira com fundo desfocado (atual), preencher a tela, ou bordas pretas
- Efeitos de transição: dissolver (atual), deslizar, zoom lento
