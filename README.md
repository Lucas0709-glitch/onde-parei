# 📖 Onde Parei

Site simples para registrar **onde parei** em uma leitura: título, volume, página atual e capa, com um botão que abre o arquivo direto no leitor.

Projeto pessoal, feito para resolver um problema real: nunca mais perder a página de onde parei.

<!-- ![Tela do Onde Parei](prints/tela.png) -->

## ✨ Funcionalidades

- Registro da leitura atual: título, subtítulo (volume), gênero, tipo e capa
- Contador de página com botões − e +, ou digitando direto, salvo automaticamente
- Botão **Iniciar / Continuar leitura**: abre arquivos CBZ e CBR no CDisplayEx, ou o PDF no navegador
- **Editar leitura** em uma janela dentro do próprio site
- **Escolher arquivo** pela janela do Windows, sem digitar o caminho

## 🛠️ Tecnologias

- HTML, CSS e JavaScript puro, sem frameworks nem bibliotecas
- `localStorage` do navegador para salvar os dados

## 🚀 Como usar

1. Baixe ou clone este repositório.
2. Abra o `index.html` no navegador **direto do arquivo** (o endereço começa com `file:///`).
3. Clique em **Editar leitura** e preencha título, página, capa e o caminho do arquivo.
4. Use os botões **−** e **+** para atualizar a página. Tudo fica salvo no navegador.

## ⚠️ Integração com o CDisplayEx (somente Windows)

Os botões **Continuar leitura** (para CBZ e CBR) e **Escolher arquivo** dependem do [CDisplayEx](https://www.cdisplayex.com) instalado e de dois scripts locais do Windows. Esses scripts **não estão neste repositório** porque contêm caminhos do meu computador.

Sem eles, o site funciona normalmente para controlar a página e abrir **PDFs** no navegador.

## 🔒 Privacidade

Nenhum dado é enviado para a internet. Tudo fica salvo no seu navegador, e os arquivos de leitura continuam no seu computador, fora do repositório.

## 👤 Autor

Feito por Lucas Santos · [GitHub](https://github.com/Lucas0709-glitch)