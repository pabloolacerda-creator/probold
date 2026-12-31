# Probold Marketing Digital — Site

Site institucional de uma página (landing page) da Probold Marketing Digital.

## O que é
Página única e responsiva com: abertura, quem somos, serviços, propósito, parceiros e contato por WhatsApp.

- `index.html` — a página
- `styles.css` — os estilos
- `motion.css` e `motion.js` — movimento, parallax e efeitos de texto (ao mudar um deles, aumente o `?v=` no `index.html`)
- `assets/` — logo, foto e imagens dos serviços

## Como ver no computador
Abra o `index.html` no navegador, ou rode um servidor local:

```bash
python -m http.server 8777
```
Depois acesse http://127.0.0.1:8777

## Publicação
Hospedado no GitHub Pages. Qualquer alteração enviada para a branch `main` entra no ar automaticamente.

## Checklist do site (31/12/2026)
- Feito: 1 a 4, 6 a 8 e 12 a 18 (Google liberado, título, prévia do link, sitemap, endereço oficial, textos das imagens, dados estruturados, links, imagens leves, celular).
- Não se aplica: 5 (robots.txt só vale na raiz do domínio; fazer quando houver domínio próprio).
- 9 Google Search Console: site verificado em 31/12/2026 na conta principal do Pablo (não apagar `googleaefd4af17fe5d6cf.html`); sitemap enviado, mas a 1ª leitura deu "Não foi possível buscar". Rever.
- 11 IndexNow: aviso aceito (202) em 31/12/2026. Chave: `fb48413218a30294b97697984d439239.txt`.
- Falta: 9 (status "Êxito" do sitemap), 10 (Bing Webmaster Tools, depende de login) e 19 (Perfil da Empresa no Google e link na bio).
- Com domínio próprio: trocar o endereço em `canonical`, `og:url`, `og:image`, dados estruturados e `sitemap.xml`.
