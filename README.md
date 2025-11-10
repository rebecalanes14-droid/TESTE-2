
# Orçamentador Interativo — Rainha do Aço 👑

Next.js (App Router) com visual preto/dourado, fluxo passo a passo e cálculo estimado.
Pronto para **Vercel** e **GitHub**.

## Rodar localmente
```bash
npm i
npm run dev
# abrir http://localhost:3000
```

## Deploy na Vercel
1. Crie um repositório no GitHub e **suba** estes arquivos.
2. Em **vercel.com/new**, selecione o repositório e clique em **Deploy**.
3. A Vercel detecta **Next.js** e publica automaticamente.

## Ajustes rápidos
- Preços: edite os valores em `app/page.tsx` no objeto `PRECO`.
- Limite de portas: ajuste `LIMITES.maxPortas`.
- Cores: edite o array `cores`.
- Branding: troque `public/logo-rainha.svg`.

## Observações
- Os valores são **estimativas**; medições técnicas podem alterar o preço final.
- O botão "Enviar por e-mail" abre um `mailto:` com o JSON do orçamento.


### Links (editar)
- Instagram: edite `SOCIAL.instagram` em `app/page.tsx`
- WhatsApp: edite `SOCIAL.whatsappNumber` (formato 55DDDNUMERO)
- Catálogo: edite `SOCIAL.catalogo`
- E-mail: edite `SOCIAL.email`
