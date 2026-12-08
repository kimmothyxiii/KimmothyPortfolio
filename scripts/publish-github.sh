#!/usr/bin/env sh
# Publica el estado actual de main en GitHub (kimmothyxiii/KimmothyPortfolio) como UN commit nuevo.
#
# Qué hace: toma el árbol de main (el contenido, no el historial), crea un commit nuevo encima del
# último de GitHub y lo sube a su rama main. Ese commit usa la identidad noreply de GitHub
# (kimmothyxiii@users.noreply.github.com): no lleva el correo personal ni el historial local.
# Uso: sh scripts/publish-github.sh "mensaje del commit"
# Dónde se usa: a mano, desde la carpeta web/. GitHub Actions construye y publica en Pages al
# recibir el push (ver .github/workflows/pages.yml).
#
# Cómo funciona:
# - git commit-tree crea el commit sin tocar tu rama local ni su historial.
# - Si GitHub ya tiene el mismo árbol, el script termina sin subir nada.
# Ojo: el historial completo, con el correo personal, se queda en el homelab. Por eso se publica con
# este script y no con un git push de main a GitHub, que subiría ese historial.
set -e
# nombre del remoto de GitHub en git (git remote -v)
REMOTE=github
# identidad del commit: nombre de usuario de GitHub y su correo noreply
NAME=kimmothyxiii
EMAIL=kimmothyxiii@users.noreply.github.com
# mensaje del commit; si no se pasa, usa uno genérico
MSG=${1:-"Actualizar portfolio"}

# trae la última versión de main de GitHub; si falla (sin red o primer uso), sigue igual
git fetch -q "$REMOTE" main 2>/dev/null || true
# árbol de archivos de main local (lo que se publica)
TREE=$(git rev-parse main^{tree})
# si GitHub ya tiene una rama main, el commit nuevo es hijo suyo (-p): el push avanza, no reescribe
if git rev-parse -q --verify "$REMOTE/main" >/dev/null; then
  PARENT="-p $REMOTE/main"
  # mismo árbol = nada que publicar: sale sin crear commit
  [ "$(git rev-parse "$REMOTE/main^{tree}")" = "$TREE" ] && { echo "GitHub ya tiene este contenido."; exit 0; }
else
  # primer envío: el commit no tiene padre
  PARENT=""
fi
# crea el commit con la identidad noreply en autor y en committer; $PARENT va sin comillas a propósito
COMMIT=$(GIT_AUTHOR_NAME=$NAME GIT_AUTHOR_EMAIL=$EMAIL GIT_COMMITTER_NAME=$NAME GIT_COMMITTER_EMAIL=$EMAIL \
  git commit-tree "$TREE" $PARENT -m "$MSG")
# sube el commit a la rama main de GitHub (no toca la rama main local)
git push "$REMOTE" "$COMMIT:refs/heads/main"
echo "Publicado: $COMMIT"
