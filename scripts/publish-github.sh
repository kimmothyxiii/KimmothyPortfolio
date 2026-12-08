#!/usr/bin/env sh
# Publica el estado actual de main en GitHub (kimmothyxiii/KimmothyPortfolio) como UN commit nuevo,
# firmado con el correo privado de GitHub. El historial completo (con el correo personal) se queda
# en el homelab. GitHub Actions construye y publica en Pages al recibir el push.
set -e
REMOTE=github
NAME=kimmothyxiii
EMAIL=kimmothyxiii@users.noreply.github.com
MSG=${1:-"Actualizar portfolio"}

git fetch -q "$REMOTE" main 2>/dev/null || true
TREE=$(git rev-parse main^{tree})
if git rev-parse -q --verify "$REMOTE/main" >/dev/null; then
  PARENT="-p $REMOTE/main"
  [ "$(git rev-parse "$REMOTE/main^{tree}")" = "$TREE" ] && { echo "GitHub ya tiene este contenido."; exit 0; }
else
  PARENT=""
fi
COMMIT=$(GIT_AUTHOR_NAME=$NAME GIT_AUTHOR_EMAIL=$EMAIL GIT_COMMITTER_NAME=$NAME GIT_COMMITTER_EMAIL=$EMAIL \
  git commit-tree "$TREE" $PARENT -m "$MSG")
git push "$REMOTE" "$COMMIT:refs/heads/main"
echo "Publicado: $COMMIT"
