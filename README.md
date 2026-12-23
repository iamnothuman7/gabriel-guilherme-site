# Site de Gabriel Rodrigues e Guilherme Melo

Site estático conjunto: arquitetura e engenharia. No ar em https://gabrielrodrigues.duckdns.org.

- `site/`: o site. Para abrir: `python -m http.server 5540 --bind 127.0.0.1 --directory site`
- `site/js/site.js`: os números de WhatsApp ficam na primeira linha (`WHATSAPP`), com DDI e DDD.
- `site/js/casa.js`: o modelo da casa (peças em metros). `motor.js` desenha; `jornada.js` tem o roteiro: uma cena por parada da rolagem, com câmera, luz e lado do texto.
- `site/luz/`: a luz já calculada. **Mudou qualquer peça em `casa.js`? Rode `bash maquetes/luz.sh`** (uns 6 minutos) ou as sombras saem do lugar.
- `maquetes/folha.js`: mostra várias cenas numa folha, para conferir.
- Sem WebGL2, a página usa a imagem parada `img/capa*.webp`. Com movimento reduzido no aparelho, a câmera troca sem animação.

## Publicar
Faça o commit e rode `bash deploy/publicar.sh "o que mudou"`. O script envia os arquivos ao GitHub e põe a mesma versão no servidor.
Ele cria um commit próprio no GitHub: o histórico local é separado, então não use `git push` direto.
Para voltar uma versão, use o comando que o script mostra no final.
