# Deploy Rápido — Print3D Farm

## 1. Criar repo no GitHub

```bash
cd print3d-farm
git init
git add .
git commit -m "feat: print3d farm - serviço de impressão 3D"
gh repo create print3d-farm --public --push --source=.
```

Ou manualmente: cria o repo em github.com/new e depois:
```bash
git remote add origin https://github.com/SEU_USER/print3d-farm.git
git push -u origin main
```

## 2. Deploy na Vercel

### Opção A: Via CLI
```bash
npm i -g vercel
vercel
```
Segue os prompts — a Vercel deteta Next.js automaticamente.

### Opção B: Via Dashboard
1. Vai a [vercel.com/new](https://vercel.com/new)
2. Importa o repo `print3d-farm`
3. Clica "Deploy" — zero configuração necessária

## 3. Instalar e Correr Localmente

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Estrutura

```
print3d-farm/
├── app/
│   ├── layout.js      # Layout root + metadata + Inter font
│   ├── page.js         # Entry point (importa App)
│   └── globals.css     # Tailwind + resets
├── components/
│   └── App.jsx         # App completa (1100 linhas)
├── package.json
├── next.config.js
├── tailwind.config.js
├── jsconfig.json
└── vercel.json
```
