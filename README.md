# arquiteto-archiva

Reprodução estática do site Archiva em português brasileiro.

Reprodução da página https://interior.framer.photos/ com HTML, CSS e JavaScript puro. Os arquivos usam caminhos relativos, sem dependências de instalação, Framer, analytics ou bibliotecas de interface.

## Executar

Na pasta do projeto:

```sh
python -m http.server 3000 --bind 0.0.0.0
```

Abra `http://localhost:3000/` no computador que está executando o servidor. Uma hospedagem estática pode servir esta pasta diretamente. As rotas são diretórios com `index.html`, incluindo contato, projetos, serviços e artigos.

## Arquivos

- `index.html`: página inicial.
- `styles.css`: estilos e adaptações para desktop, tablet e celular.
- `script.js`: navegação, rolagem, contadores, etapas, depoimentos, vídeo e validação local do formulário.
- `gallery.js`: carrossel infinito com deslocamento, expansão central, física de mola, arraste e teclado.
- `assets/`: imagens, fontes e vídeo sem áudio, armazenados localmente.
- Pastas `about-us`, `project`, `services`, `blog`, `testimonials`, `contact-us` e `404`: destinos locais dos links.
- `RELATORIO.md`: escopo da comparação, diferenças e integrações pendentes.
- `validation/check.py`: verificação geral com Playwright, quando disponível no ambiente.
- `validation/gallery_check.py`: testes de movimento, expansão, loop, arraste, toque e movimento reduzido.
- `validation/autoplay_check.py`: avanço automático contínuo e retomada após navegação manual.

## Galeria

A galeria avança automaticamente a cada 3,2 segundos enquanto está visível. Clique, arraste e setas do teclado permitem selecionar manualmente outro card; o avanço automático continua depois. Com a preferência de movimento reduzido, os cards trocam instantaneamente, sem animação de deslocamento.

## Formulário

O formulário valida os campos no navegador. Nenhuma mensagem é enviada ou armazenada. A interface informa isso antes e depois da validação. Para produção, conecte um serviço de envio e configure seus próprios destinos.

## Recursos

Imagens, logotipos, textos e vídeo foram obtidos da referência pública para esta reprodução local. A propriedade e as licenças permanecem com seus respectivos titulares. O vídeo contém a identificação de copyright “2025 Rawpixel Ltd.” nos metadados. A reprodução local não concede licença de publicação desses recursos; confirme as autorizações antes de disponibilizá-los publicamente.

Código-fonte: https://github.com/devgustavotinti/arquiteto-archiva. O envio ao repositório não publica automaticamente um site em produção. Nenhuma integração de envio de formulários foi realizada.
