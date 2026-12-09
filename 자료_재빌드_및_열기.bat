@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/2] 웹페이지 · Markdown · PDF 동시 재생성 중...
node build.js
if errorlevel 1 (
  echo 빌드 중 오류가 발생했습니다.
  pause
  exit /b 1
)
echo [2/2] 완료! 브라우저에서 웹페이지를 엽니다.
start "" "%~dp0index.html"
