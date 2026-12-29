# Site de Gabriel Rodrigues

Site estático de arquitetura e interiores. Guilherme Melo (energia solar) aparece em uma seção. No ar em https://gabrielrodrigues.duckdns.org.

- `site/`: o site. Para abrir: `python -m http.server 5540 --bind 127.0.0.1 --directory site`
- WhatsApp do Gabriel: o link aparece duas vezes (e o número escrito, uma) em `site/index.html` (`wa.me/...`), com DDI e DDD. O do Guilherme aparece uma vez, no botão da seção dele.
- `site/img/compartilhar.jpg`: a imagem que aparece ao mandar o link. O endereço do site está nas linhas `canonical` e `og:` do `index.html`, em `robots.txt` e em `sitemap.xml`: troque nos três quando houver domínio próprio.
- `site/js/casa.js`: o modelo da casa (peças em metros). `malhas.js` monta a geometria em segundo plano (Worker), para a página não travar ao abrir; `motor.js` desenha; `roteiro.js` tem as cenas e o caminho da câmera; `jornada.js` liga a rolagem a ele. No celular e no tablet a rolagem é assistida: cada rolada leva até a próxima seção (classe `assistida`). No computador é a rolagem comum.
- `testes/roteiro.mjs`: **mexeu em `roteiro.js` ou `casa.js`? Rode `node testes/roteiro.mjs`.** Ele acusa parede atravessada, tranco e giro rápido demais.
- `testes/fluidez.js`: mede quadros perdidos na rolagem. Mexeu em `motor.js`? O alvo é zero num PC simples (Radeon 610M, 1366 × 768).
- `testes/telas.js`: confere texto cortado, sobreposição e toques em qualquer tamanho. Cole no console da página local e rode `await telas([[320,568],[390,844],[844,390]])`.
- `site/luz/`: a luz já calculada. **Mudou qualquer peça em `casa.js`? Rode `bash maquetes/luz.sh`** (uns 6 minutos) ou as sombras saem do lugar.
- `maquetes/folha.js`: mostra várias cenas numa folha, para conferir.
- Sem WebGL2, ou em aparelho lento demais para 3D, a página usa a imagem parada `img/capa*.webp`. Com movimento reduzido no aparelho, a câmera troca sem animação.

## Publicar
Faça o commit e rode `bash deploy/publicar.sh "o que mudou"`. O script envia os arquivos ao GitHub e põe a mesma versão no servidor.
Ele cria um commit próprio no GitHub: o histórico local é separado, então não use `git push` direto.
Para voltar uma versão, use o comando que o script mostra no final.
