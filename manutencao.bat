@echo off
chcp 65001 >nul
title Manutencao do site evandro.eng.br
cd /d "%~dp0"

echo ==========================================
echo  MANUTENCAO DO SITE - evandro.eng.br
echo ==========================================
echo.

echo [1/4] Gerando o site (npm run build)...
call npm run build
if errorlevel 1 goto erro

echo.
echo [2/4] Preparando as alteracoes (git add)...
git add -A

echo.
set "MSG="
set /p "MSG=Descreva a alteracao (Enter = Atualiza site): "
if "%MSG%"=="" set "MSG=Atualiza site"

echo.
echo [3/4] Gravando as alteracoes (git commit)...
git commit -m "%MSG%"
if errorlevel 1 (
  echo.
  echo Nada novo para gravar, ou houve erro no commit. Nada foi enviado.
  goto fim
)

echo.
echo [4/4] Enviando ao GitHub (git push)...
git push
if errorlevel 1 goto erro

echo.
echo CONCLUIDO. O Cloudflare publica a nova versao sozinho.
echo Confira em dash.cloudflare.com > Workers and Pages > site > Deployments.
goto fim

:erro
echo.
echo ERRO: veja a mensagem acima. Se o erro ocorreu no build, nada foi enviado.

:fim
echo.
pause
