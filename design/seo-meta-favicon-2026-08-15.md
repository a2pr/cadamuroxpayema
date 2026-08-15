# Favicon, título, autor e SEO/meta mobile

## Objetivo
Antes de compartilhar o link do convite com os convidados, trocar o favicon padrão do Vite/Vue por um ícone próprio, confirmar o título da aba, adicionar crédito de autoria e completar as meta tags de SEO/preview social — com atenção especial para mobile, já que o site é focado 100% em celular e será acessado por menos de 15 pessoas.

## Decisões
- **Favicon**: monograma "P & A" na paleta já usada pela Opção C (fundo creme `#F7F1E8`, anel dourado `#C9A66B`, texto vinho `#7A2E3A`) — em vez de uma miniatura da foto do casal, que fica ilegível em tamanhos de favicon (16×16/32×32).
- **Domínio**: `cadamuroxpayema.com.br`, usado em `og:url`, `canonical` e nas URLs absolutas de `og:image`/`twitter:image`.
- **Indexação**: como é um convite privado para um grupo pequeno, `robots` foi configurado como `noindex, nofollow` — as tags de preview continuam funcionando normalmente quando o link é compartilhado direto (WhatsApp, iMessage etc.), só não aparece em buscas do Google.
- **Título**: já estava correto (`Save the Date`) desde a implementação original — nenhuma mudança necessária.

## Implementação

**Ícones gerados** (`public/`):
- `favicon.svg` (novo) — SVG desenhado à mão: círculo creme com anel dourado (`stroke`), texto "P&A" centralizado em itálico serifado (`font-family: 'Great Vibes', 'EB Garamond', Georgia, serif`), declarado como ícone principal.
- `favicon.ico` (sobrescrito — antes era o ícone padrão do Vite) — regenerado via PIL como ICO multi-resolução (16/32/48px) a partir do mesmo desenho do monograma, renderizado com a fonte local `DejaVu Serif Italic` (Great Vibes/EB Garamond não estão instaladas como fontes de sistema, então a versão raster usa a serifada itálica mais próxima disponível — suficiente no tamanho de favicon). Mantido como `alternate icon` para navegadores sem suporte a favicon SVG.
- `apple-touch-icon.png` (novo, 180×180, fundo sólido sem transparência) — mesmo monograma, usado quando o convidado adiciona o site à tela inicial do iOS.

**`index.html`** — `<head>` expandido:
- Ícones: `<link rel="icon" type="image/svg+xml">` + `alternate icon` (.ico) + `apple-touch-icon`.
- Mobile: `theme-color` (`#F7F1E8`, cor de fundo do site), `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`.
- Autoria/SEO: `meta[name=author]` = "Andrés Payema", `meta[name=description]`, `meta[name=robots]` = `noindex, nofollow`, `link[rel=canonical]`.
- Preview social: Open Graph completo (`og:type`, `og:title`, `og:description`, `og:image`, `og:url`, `og:locale`) e Twitter Card (`twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`).
- Todos os textos foram escritos como texto estático no `index.html` (sem lib de head management como `@vueuse/head`) — o conteúdo é fixo para esta página única, então uma abstração dinâmica seria over-engineering; os valores foram derivados manualmente de `src/config/invitation.ts` (nomes, data, mensagens).

**Bônus — remoção do Vue DevTools**: durante a verificação, `vite.config.ts` ainda importava e usava `vite-plugin-vue-devtools` (injeta um badge/ícone flutuante do Vue durante `npm run dev`), apesar de uma sessão anterior já ter pedido a remoção. Removida a importação/uso do plugin em `vite.config.ts` e desinstalado `vite-plugin-vue-devtools` do `package.json` (`npm uninstall`) — interpretado como parte do pedido "remove default vue icon".

**Fora de escopo** (decisão consciente, não implementado):
- `manifest.json`/PWA/service worker — não foi pedido e seria over-engineering para uma página única estática.
- Lib de head management (`@vueuse/head`, `unhead`) — conteúdo fixo, hardcode direto no `index.html` é mais simples.
- `public/images/photo1.jpeg` (asset órfão identificado numa sessão anterior) — mantido sem alteração, é uma questão separada.

## Verificação
- `npm run type-check` sem erros.
- `npm run build` — build de produção limpo; `vite-plugin-image-optimizer` otimizou os 3 novos assets sem erro (`favicon.svg` -12%, `apple-touch-icon.png` -77%); `dist/index.html` conferido via `grep` para confirmar que todas as meta tags foram para o build (build nunca editado manualmente, só inspecionado).
- `playwright-cli` (device "iPhone 13", `npm run dev`) — `document.querySelector` confirmou em runtime: favicon SVG/ICO/apple-touch-icon com os hrefs corretos, `theme-color`, `author`, `description`, `robots`, `canonical`, `og:title`, `og:image`, `twitter:card` todos com os valores esperados; nenhum badge do Vue DevTools presente no DOM (`#vue-devtools-anchor` ausente); screenshot mobile confirma que o layout da página continua idêntico; console sem novos erros (só o warning pré-existente do vue-router).
- Ícones inspecionados visualmente (master 512×512, preview 32×32/16×16, apple-touch-icon 180×180) — monograma "P & A" legível em todos os tamanhos, cores conferem com a paleta da Opção C.
