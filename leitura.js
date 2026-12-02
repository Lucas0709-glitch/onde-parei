"use strict";

/* ==========================================================
   Onde Parei - leitura atual (salva no navegador)
   ========================================================== */

const CHAVE = "ondeparei:leitura";

const PADRAO = {
    titulo: "Nome da leitura",
    subtitulo: "Volume ou capítulo",
    pagina: 1,
    genero: "misterio",
    tipo: "novel",
    capa: "",
    pdf: "",
    cbz: "",
    cbr: ""
};

const $ = (id) => document.getElementById(id);

function carregar() {
    try {
        const salvo = localStorage.getItem(CHAVE);
        return salvo ? { ...PADRAO, ...JSON.parse(salvo) } : { ...PADRAO };
    } catch {
        return { ...PADRAO };
    }
}

function salvar() {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch {
        aviso("Não consegui salvar no navegador (armazenamento bloqueado).");
    }
}

let dados = carregar();

/* ---------- Caminhos ---------- */

const ABSOLUTO = /^([A-Za-z]:[\\/]|\\\\)/;

function codificar(caminho) {
    return caminho.replace(/\\/g, "/").split("/").map(encodeURIComponent).join("/");
}

/* Tira espaços e aspas das pontas ("Copiar como caminho" do Windows cola com aspas). */
function limpar(caminho) {
    return (caminho || "").trim().replace(/^["'“”]+|["'“”]+$/g, "").trim();
}

/* Endereço que o navegador entende, para caminho relativo ou completo do Windows. */
function urlDoArquivo(caminho) {
    caminho = limpar(caminho);
    if (/^\\\\/.test(caminho)) return "file:" + codificar(caminho);      // \\servidor\pasta
    const unidade = caminho.match(/^([A-Za-z]):[\\/](.*)$/s);                    // C:\pasta
    if (unidade) return "file:///" + unidade[1] + ":/" + codificar(unidade[2]);
    return codificar(caminho);
}

/* Devolve o caminho completo do Windows (com "/") ou null se não der para descobrir. */
function caminhoCompleto(caminho) {
    caminho = limpar(caminho);
    if (ABSOLUTO.test(caminho)) return caminho.replace(/\\/g, "/");
    if (location.protocol !== "file:") return null;
    try {
        const p = decodeURIComponent(new URL(codificar(caminho), location.href).pathname);
        return p.replace(/^\/(?=[A-Za-z]:)/, "");
    } catch {
        return null;
    }
}

/* ---------- Tela ---------- */

const MSG_CAMINHO = "Para abrir no CDisplayEx, use o caminho completo (ex.: D:\\Leituras\\vol3.cbz) em Editar leitura, ou abra esta página direto do arquivo no computador.";

/* Botão único: "Iniciar leitura" (página <= 1) ou "Continuar leitura" (página > 1).
   Abre o CBZ (ou CBR) no CDisplayEx; se não houver, abre o PDF no navegador. */
function configurarBotao() {
    const a = $("ler");
    a.removeAttribute("href");
    a.removeAttribute("target");
    a.removeAttribute("rel");
    a.textContent = dados.pagina > 1 ? "▶️ Continuar leitura" : "📖 Iniciar leitura";

    let semCaminho = false;
    for (const caminho of [dados.cbz, dados.cbr]) {
        if (!limpar(caminho)) continue;
        const completo = caminhoCompleto(caminho);
        if (completo) {
            a.href = "cdisplay:" + encodeURIComponent(completo);
            a.hidden = false;
            aviso("");
            return;
        }
        semCaminho = true;
    }

    if (limpar(dados.pdf)) {
        a.href = urlDoArquivo(dados.pdf);
        a.target = "_blank";
        a.rel = "noopener";
        a.hidden = false;
        aviso(semCaminho ? MSG_CAMINHO : "");
        return;
    }

    a.hidden = true;
    aviso(semCaminho ? MSG_CAMINHO : "Nenhum arquivo de leitura definido. Use Editar leitura.");
}

function desenhar() {
    document.body.dataset.genero = dados.genero;
    document.body.dataset.tipo = dados.tipo;
    document.title = `Onde Parei - ${dados.titulo}`;

    $("titulo").textContent = dados.titulo;
    $("subtitulo").textContent = dados.subtitulo;
    $("subtitulo").hidden = !dados.subtitulo;
    $("pagina").value = dados.pagina;

    const capa = $("capa");
    if (limpar(dados.capa)) {
        capa.src = urlDoArquivo(dados.capa);
        capa.hidden = false;
    } else {
        capa.hidden = true;
    }

    configurarBotao();
}

function aviso(texto) {
    const el = $("aviso");
    el.textContent = texto || "";
    el.hidden = !texto;
}

/* ---------- Página editável direto no site ---------- */

function mudarPagina(valor) {
    const n = Math.max(0, Math.floor(Number(valor)));
    if (Number.isNaN(n)) {
        $("pagina").value = dados.pagina;
        return;
    }
    dados.pagina = n;
    $("pagina").value = n;
    salvar();
    configurarBotao();
}

$("menos").addEventListener("click", () => mudarPagina(dados.pagina - 1));
$("mais").addEventListener("click", () => mudarPagina(dados.pagina + 1));
$("pagina").addEventListener("change", (e) => mudarPagina(e.target.value));
$("pagina").addEventListener("keydown", (e) => {
    if (e.key === "Enter") e.target.blur();
});
$("pagina").addEventListener("focus", (e) => e.target.select());

/* ---------- Editar leitura ---------- */

const dlg = $("dlg-editar");

$("editar").addEventListener("click", () => {
    $("f-titulo").value = dados.titulo;
    $("f-subtitulo").value = dados.subtitulo;
    $("f-pagina").value = dados.pagina;
    $("f-genero").value = dados.genero;
    $("f-tipo").value = dados.tipo;
    $("f-capa").value = dados.capa;
    $("f-pdf").value = dados.pdf;
    $("f-cbz").value = dados.cbz;
    $("f-cbr").value = dados.cbr;
    dlg.showModal();
});

$("cancelar").addEventListener("click", () => dlg.close());

$("form-editar").addEventListener("submit", () => {
    dados = {
        titulo: $("f-titulo").value.trim() || PADRAO.titulo,
        subtitulo: $("f-subtitulo").value.trim(),
        pagina: Math.max(0, Math.floor(Number($("f-pagina").value)) || 0),
        genero: $("f-genero").value,
        tipo: $("f-tipo").value,
        capa: limpar($("f-capa").value),
        pdf: limpar($("f-pdf").value),
        cbz: limpar($("f-cbz").value),
        cbr: limpar($("f-cbr").value)
    };
    salvar();
    desenhar();
});

/* ---------- Escolher arquivo (janela do Windows) ---------- */

/* O navegador esconde o caminho completo de arquivos escolhidos, então a janela de seleção
   é aberta pelo Windows (abrir-cdisplay.ps1), que grava a escolha em selecao.js, ao lado desta página. */
let esperaTimer = null;

function aplicarSelecao(caminho) {
    const ext = caminho.split(".").pop().toLowerCase();
    dados.cbz = dados.cbr = dados.pdf = "";
    if (ext === "pdf") dados.pdf = caminho;
    else if (ext === "cbr" || ext === "rar") dados.cbr = caminho;
    else dados.cbz = caminho;
    salvar();
    desenhar();
    aviso("✅ Arquivo selecionado: " + caminho.split("\\").pop());
}

function esperarSelecao(token) {
    clearInterval(esperaTimer);
    const limite = Date.now() + 3 * 60 * 1000;
    esperaTimer = setInterval(() => {
        if (Date.now() > limite) {
            clearInterval(esperaTimer);
            aviso("");
            return;
        }
        const s = document.createElement("script");
        s.charset = "utf-8";
        s.src = "selecao.js?t=" + Date.now();
        s.onload = () => {
            s.remove();
            const r = window.SELECAO;
            if (r && r.token === token) {
                clearInterval(esperaTimer);
                aplicarSelecao(r.caminho);
            }
        };
        s.onerror = () => s.remove();
        document.head.appendChild(s);
    }, 1000);
}

$("escolher").addEventListener("click", () => {
    const pasta = location.protocol === "file:" ? caminhoCompleto(".") : null;
    if (!pasta) {
        aviso("Para usar o seletor, abra esta página direto do arquivo no computador (endereço começando com file:///).");
        return;
    }
    const token = String(Date.now());
    const a = document.createElement("a");
    a.href = "cdisplay:escolher?pasta=" + encodeURIComponent(pasta) + "&token=" + token;
    document.body.appendChild(a);
    a.click();
    a.remove();
    aviso("📂 Escolha o arquivo na janela do Windows...");
    esperarSelecao(token);
});

desenhar();
