/**
 * Porta-retrato TV — servidor (Google Apps Script) — V2
 *
 * Estrutura no Drive:
 *   Porta-retrato/          <- PASTA_ID aponta para esta pasta-mãe
 *     Itália 2026/          <- cada subpasta é um álbum
 *     Natal 2025/
 *     (fotos soltas aqui)   <- viram um álbum com o nome da pasta-mãe
 *
 * Endereços (todos devolvem JSON):
 *   ?acao=albuns                 -> álbuns com o total de fotos
 *   ?acao=lista&albuns=ID1,ID2   -> fotos dos álbuns, em ordem de data (sem "albuns" = todos)
 *   ?acao=foto&id=XXX&tam=1280   -> foto redimensionada (base64), data e local
 *   sem parâmetros               -> abre o player no navegador
 *
 * As pastas continuam privadas. O script só entrega imagens da pasta-mãe e das subpastas dela.
 * Compatível com o player V1.
 */

// ===================== CONFIGURAÇÃO =====================

// ID da pasta-mãe: o trecho do link depois de /folders/
var PASTA_ID = 'COLE_AQUI_O_ID_DA_PASTA';

// Tamanho padrão (lado maior, em pixels) e tamanhos que o player pode pedir.
var TAMANHO = 1920;
var TAMANHOS = [640, 960, 1280, 1920, 2560];

// Por quantos minutos a lista de álbuns e fotos fica guardada antes de ler o Drive de novo.
var MINUTOS_CACHE = 10;

// ========================================================


function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.acao === 'albuns') return responderJson({ versao: 2, albuns: listarAlbuns() });
    if (p.acao === 'lista') return responderJson({ versao: 2, fotos: listarFotos(p.albuns) });
    if (p.acao === 'foto') return responderJson(obterFoto(p.id, p.tam));
    if (p.acao) return responderJson({ erro: 'Ação desconhecida: ' + p.acao });
  } catch (err) {
    return responderJson({ erro: String((err && err.message) || err) });
  }
  return HtmlService.createHtmlOutputFromFile('Player')
    .setTitle('Porta-retrato')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}


// ---------------- Álbuns ----------------

/** Subpastas com fotos (e a própria pasta-mãe, se tiver fotos soltas), em ordem de nome. */
function listarAlbuns() {
  return comCache('albuns', function () {
    exigirDrive();
    var raiz = DriveApp.getFolderById(PASTA_ID);
    var albuns = [];
    var soltas = contarFotos(PASTA_ID);
    if (soltas) albuns.push({ id: PASTA_ID, nome: raiz.getName(), total: soltas });
    var pastas = raiz.getFolders();
    while (pastas.hasNext()) {
      var pasta = pastas.next();
      if (pasta.isTrashed()) continue;
      var total = contarFotos(pasta.getId());
      if (total) albuns.push({ id: pasta.getId(), nome: pasta.getName(), total: total });
    }
    albuns.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt', { numeric: true }); });
    return albuns;
  });
}

function contarFotos(pastaId) {
  var total = 0, token = null;
  do {
    var r = Drive.Files.list({
      q: consultaFotos(pastaId), fields: 'nextPageToken,files(id)', pageSize: 1000, pageToken: token
    });
    total += (r.files || []).length;
    token = r.nextPageToken;
  } while (token);
  return total;
}

function consultaFotos(pastaId) {
  return "'" + pastaId + "' in parents and trashed = false and mimeType contains 'image/'";
}

/** IDs das pastas de onde o script aceita entregar fotos: a pasta-mãe e as subpastas. */
function pastasPermitidas(semCache) {
  var montar = function () {
    var ids = [PASTA_ID];
    var pastas = DriveApp.getFolderById(PASTA_ID).getFolders();
    while (pastas.hasNext()) ids.push(pastas.next().getId());
    return ids;
  };
  if (semCache) {
    CacheService.getScriptCache().remove('permitidas_' + PASTA_ID);
  }
  return comCache('permitidas', montar);
}


// ---------------- Fotos ----------------

/**
 * Fotos dos álbuns pedidos (lista de IDs separados por vírgula; vazio = todos),
 * em ordem de data. Cada foto: { id, nome, a: id do álbum, t: data em ms (para ordenar) }.
 */
function listarFotos(albunsCsv) {
  var todos = listarAlbuns();
  var pedidos = albunsCsv ? String(albunsCsv).split(',') : null;
  var escolhidos = todos.filter(function (a) { return !pedidos || pedidos.indexOf(a.id) > -1; });
  if (!escolhidos.length) escolhidos = todos;  // álbum apagado ou renomeado: mostra todos

  var fotos = [];
  escolhidos.forEach(function (a) { fotos = fotos.concat(fotosDoAlbum(a.id)); });
  fotos.sort(function (x, y) {
    return (x.t - y.t) || x.nome.localeCompare(y.nome, 'pt', { numeric: true });
  });
  return fotos;
}

function fotosDoAlbum(albumId) {
  return comCache('album_' + albumId, function () {
    exigirDrive();
    var fotos = [], token = null;
    do {
      var r = Drive.Files.list({
        q: consultaFotos(albumId),
        fields: 'nextPageToken,files(id,name,createdTime,imageMediaMetadata(time))',
        pageSize: 1000, pageToken: token
      });
      (r.files || []).forEach(function (f) {
        fotos.push({ id: f.id, nome: f.name, a: albumId, t: dataDaFoto(f).t });
      });
      token = r.nextPageToken;
    } while (token);
    return fotos;
  });
}

/**
 * Entrega uma foto redimensionada pelo próprio Drive (funciona também com HEIC do iPhone),
 * com a data em que foi tirada e o nome do lugar (quando a foto tem GPS).
 */
function obterFoto(id, tam) {
  if (!id) throw new Error('Faltou o id da foto.');
  exigirDrive();

  var meta = Drive.Files.get(id, {
    fields: 'id,name,mimeType,parents,thumbnailLink,createdTime,imageMediaMetadata(time,location)'
  });

  // Segurança: só entrega imagens da pasta-mãe ou das subpastas dela.
  var pais = (meta.parents || []).map(function (p) { return typeof p === 'string' ? p : p.id; });
  var dentro = function (permitidas) {
    return pais.some(function (p) { return permitidas.indexOf(p) > -1; });
  };
  if (!dentro(pastasPermitidas()) && !dentro(pastasPermitidas(true))) {
    throw new Error('Esta foto não pertence às pastas do porta-retrato.');
  }
  if (!/^image\//.test(meta.mimeType)) throw new Error('Este arquivo não é uma foto.');

  var lado = TAMANHOS.indexOf(Number(tam)) > -1 ? Number(tam) : TAMANHO;
  var blob = null;
  if (meta.thumbnailLink) {
    var url = meta.thumbnailLink.replace(/=s\d+$/, '=s' + lado);
    var resp = UrlFetchApp.fetch(url, {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true
    });
    if (resp.getResponseCode() === 200) blob = resp.getBlob();
  }
  // Plano B: o Drive ainda não gerou a miniatura (foto recém-enviada).
  if (!blob) {
    var arquivo = DriveApp.getFileById(id);
    if (arquivo.getSize() > 8 * 1024 * 1024) {
      throw new Error('Foto ainda sendo processada pelo Drive. Tente de novo em alguns minutos.');
    }
    blob = arquivo.getBlob();
  }

  var info = meta.imageMediaMetadata || {};
  return {
    id: id,
    nome: meta.name,
    tipo: blob.getContentType() || 'image/jpeg',
    dados: Utilities.base64Encode(blob.getBytes()),
    data: dataDaFoto(meta).data,
    local: nomeDoLocal(info.location)
  };
}


// ---------------- Data e local ----------------

/**
 * Data em que a foto foi tirada: dados da câmera (EXIF) ou, se não houver
 * (ex.: fotos de WhatsApp), a data no nome do arquivo. Último recurso: data de envio ao Drive,
 * usada só para ordenar (não aparece na legenda).
 */
function dataDaFoto(f) {
  var exif = f.imageMediaMetadata && f.imageMediaMetadata.time;
  var r = exif && /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(exif);
  if (!r || !dataValida(r)) {
    r = /((?:19|20)\d{2})(\d{2})(\d{2})(?:[_-]?(\d{2})(\d{2})(\d{2}))?/.exec(f.name || '');
    if (r && !dataValida(r)) r = null;
  }
  if (r) {
    var n = function (i) { return Number(r[i] || 0); };
    var t = Date.UTC(n(1), n(2) - 1, n(3), n(4), n(5), n(6));
    var iso = r[1] + '-' + r[2] + '-' + r[3] + 'T' + (r[4] || '00') + ':' + (r[5] || '00') + ':' + (r[6] || '00');
    return { t: t, data: iso };
  }
  return { t: f.createdTime ? Date.parse(f.createdTime) : 0, data: '' };
}

function dataValida(r) {
  var mes = Number(r[2]), dia = Number(r[3]);
  return mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31;
}

/** Nome da cidade a partir do GPS da foto. Guarda o resultado por região (~1 km). */
function nomeDoLocal(loc) {
  if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') return '';
  var chave = 'local_' + loc.latitude.toFixed(2) + '_' + loc.longitude.toFixed(2);
  var props = PropertiesService.getScriptProperties();
  var salvo = props.getProperty(chave);
  if (salvo !== null) return salvo;

  var nome;
  try {
    var r = Maps.newGeocoder().setLanguage('pt-BR').reverseGeocode(loc.latitude, loc.longitude);
    nome = escolherNomeDoLugar(r);
  } catch (err) {
    return '';  // limite diário ou falha de rede: tenta de novo numa próxima vez
  }
  try { props.setProperty(chave, nome); } catch (err) {}
  return nome;
}

function escolherNomeDoLugar(resposta) {
  var preferencia = ['locality', 'postal_town', 'administrative_area_level_3',
    'administrative_area_level_2', 'administrative_area_level_1', 'country'];
  var partes = [];
  ((resposta && resposta.results) || []).forEach(function (res) {
    partes = partes.concat(res.address_components || []);
  });
  for (var i = 0; i < preferencia.length; i++) {
    for (var j = 0; j < partes.length; j++) {
      if ((partes[j].types || []).indexOf(preferencia[i]) > -1) return partes[j].long_name;
    }
  }
  return '';
}


// ---------------- Utilidades ----------------

function comCache(chave, calcular) {
  var cache = CacheService.getScriptCache();
  var k = chave + '_' + PASTA_ID;
  var guardado = cache.get(k);
  if (guardado) return JSON.parse(guardado);
  var valor = calcular();
  try { cache.put(k, JSON.stringify(valor), MINUTOS_CACHE * 60); } catch (err) {
    // Valor grande demais para o cache (álbum com milhares de fotos): segue sem cache.
  }
  return valor;
}

function exigirDrive() {
  if (typeof Drive === 'undefined') {
    throw new Error('Ative o serviço "Drive API" no editor (Serviços > + > Drive API).');
  }
}

function responderJson(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}


/**
 * Rode esta função no editor (botão Executar) depois de colar o código novo.
 * Ela pede as autorizações e confere se está tudo certo.
 */
function testar() {
  if (PASTA_ID === 'COLE_AQUI_O_ID_DA_PASTA') {
    throw new Error('Cole o ID da pasta-mãe na variável PASTA_ID (linha 23).');
  }
  var cache = CacheService.getScriptCache();
  cache.remove('albuns_' + PASTA_ID);
  cache.remove('permitidas_' + PASTA_ID);

  var albuns = listarAlbuns();
  if (!albuns.length) {
    Logger.log('Nenhuma foto encontrada na pasta-mãe nem nas subpastas.');
    return;
  }
  albuns.forEach(function (a) {
    cache.remove('album_' + a.id + '_' + PASTA_ID);
    Logger.log('Álbum "' + a.nome + '": ' + a.total + ' foto(s).');
  });

  var fotos = listarFotos();
  var foto = obterFoto(fotos[0].id, 640);
  Logger.log('Primeira foto: "' + foto.nome + '" · data: ' + (foto.data || 'sem data') +
    ' · local: ' + (foto.local || 'sem GPS'));
  Logger.log('Tudo certo. Agora publique uma nova versão: Implantar > Gerenciar implantações.');
}
