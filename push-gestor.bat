@echo off
echo === Limpando locks ===
del /f /q ".git\index.lock" 2>nul
del /f /q ".git\HEAD.lock" 2>nul
echo === Adicionando todos os arquivos do projeto ===
git add src\
git add public\
git add package.json
git add package-lock.json
git add next.config.ts
git add tsconfig.json
git add next-env.d.ts
git add postcss.config.mjs
git add eslint.config.mjs
git add src\app\globals.css
echo === Fazendo commit ===
git commit -m "fix: status aguardando no admin + constraint cancelado no banco"
echo === Enviando para GitHub ===
git push --force origin master
echo.
echo === PRONTO! Deploy iniciado no Vercel. ===
pause
