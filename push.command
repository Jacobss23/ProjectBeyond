#!/usr/bin/env bash
set -uo pipefail

REPO_URL="https://github.com/Jacobss23/ProjectBeyond.git"
BRANCH="main"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

printf '\033]0;Push do GitHub - ProjectBeyond\007'

echo "=============================================="
echo " Push projektu do GitHub: $REPO_URL"
echo "=============================================="
echo ""

if ! command -v git >/dev/null 2>&1; then
  echo "[BLAD] Nie znaleziono git. Zainstaluj Xcode Command Line Tools: xcode-select --install"
  read -r -n 1 -s -p "Nacisnij dowolny klawisz..."
  echo ""
  exit 1
fi

fail() {
  echo ""
  echo "[BLAD] Cos poszlo nie tak. Sprawdz komunikaty powyzej."
  read -r -n 1 -s -p "Nacisnij dowolny klawisz..."
  echo ""
  exit 1
}

if [ ! -d ".git" ]; then
  echo "[INFO] Brak repozytorium git - inicjalizuje."
  git init -b "$BRANCH" || fail
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL" || fail
else
  git remote add origin "$REPO_URL" || fail
fi

git add -A || fail

if git diff --cached --quiet; then
  echo "[INFO] Brak nowych zmian do zapisania."
else
  MSG=""
  read -r -p "Opis zmian (Enter = domyslny): " MSG
  if [ -z "$MSG" ]; then
    STAMP="$(date '+%Y-%m-%d %H:%M')"
    MSG="Aktualizacja projektu $STAMP"
  fi

  if ! git commit -m "$MSG"; then
    echo ""
    echo "[INFO] Commit nie powstal. Jesli to pierwszy raz, ustaw autora:"
    echo "       git config --global user.name \"Twoje Imie\""
    echo "       git config --global user.email \"twoj@email\""
    fail
  fi
fi

echo ""
echo "[INFO] Wysylam na origin/$BRANCH ..."
git push -u origin "$BRANCH" || fail

echo ""
echo "[OK] Gotowe. Zmiany sa na GitHubie."
read -r -n 1 -s -p "Nacisnij dowolny klawisz..."
echo ""
exit 0