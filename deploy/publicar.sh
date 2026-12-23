#!/usr/bin/env bash
# Uso: bash deploy/publicar.sh "o que mudou"
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Há mudanças sem commit."; exit 1; }
CHAVE="${CHAVE:-$HOME/.ssh/emannuel_tech_ed25519}"; SERVIDOR=root@189.11.181.167; BASE=/srv/gabriel-guilherme
git fetch -q origin
ARVORE=$(git rev-parse 'HEAD^{tree}'); PAI=$(git rev-parse -q --verify refs/remotes/origin/main || true)
if [ -n "$PAI" ] && [ "$(git rev-parse "$PAI^{tree}")" = "$ARVORE" ]; then SHA=$PAI
else SHA=$(printf '%s\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n' "${1:?diga o que mudou}" | git commit-tree "$ARVORE" ${PAI:+-p "$PAI"}); git push origin "$SHA:refs/heads/main"; fi
[ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$SHA" ] || { echo "O GitHub não confirmou o envio."; exit 1; }
git -c core.autocrlf=false archive "$SHA:site" | ssh -i "$CHAVE" -o IdentitiesOnly=yes -o BatchMode=yes "$SERVIDOR" "set -e
  D=$BASE/versoes/$SHA
  if [ ! -d \$D ]; then mkdir -p \$D.parte; tar --warning=no-timestamp -x -C \$D.parte; test -f \$D.parte/index.html; chmod -R a+rX \$D.parte; mv \$D.parte \$D; else cat >/dev/null; fi
  A=\$(readlink $BASE/atual || true)
  ln -sfn \$D $BASE/novo; mv -T $BASE/novo $BASE/atual
  echo \"No ar: $SHA\"
  if [ -n \"\$A\" ] && [ \"\$A\" != \"\$D\" ]; then echo \"Para voltar, no servidor: ln -sfn \$A $BASE/novo && mv -T $BASE/novo $BASE/atual\"; fi"
