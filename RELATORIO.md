# Relatório da reprodução

Referência: https://interior.framer.photos/

## Implementação

Página inicial reconstruída em HTML, CSS e JavaScript puro, com as mesmas seções e os recursos visuais da referência: hero, apresentação, números, galeria de interiores, projetos, serviços, vídeo, processo, depoimentos, artigos e rodapé.

As imagens, as fontes Barlow e Public Sans e o vídeo foram armazenados em `assets/`. O vídeo foi verificado por metadados: possui somente uma faixa de vídeo, sem faixa de áudio. Não há dependência do runtime Framer, pixels, analytics ou endpoints de formulário do original.

Foram criados 20 destinos internos locais, além da página inicial, para manter a navegação: sobre, serviços, projetos, depoimentos, blog, contato, páginas de detalhes e 404.

## Comparação realizada

A página inicial original e a reprodução foram examinadas nas larguras de **1440, 768 e 390 px**, com capturas de página completa e de trechos. A referência também foi inspecionada no navegador visível em aproximadamente 1180 px.

Foram preservados o recorte principal da fotografia, o título, a proporção do logotipo, a paleta, a tipografia, os cantos arredondados, a ordem das seções e os principais comportamentos responsivos. No desktop, os primeiros projetos têm composição assimétrica; no tablet, a grade passa a duas colunas; no celular, a uma coluna. O cabeçalho fica claro após rolar a página.

Há boa proximidade visual na página inicial, especialmente na primeira dobra e na estrutura das seções. **Não se afirma equivalência pixel a pixel.** As animações tornam capturas de instantes diferentes parcialmente incomparáveis.

## Interações e testes

A validação automatizada passou em **21 rotas locais**, contando a página inicial. A execução verificou:

- Ausência de rolagem horizontal em 1440, 768 e 390 px.
- Imagens carregadas e destinos locais existentes.
- Um título principal por página.
- Menu, fechamento por Escape, etapas expansíveis e troca da imagem correspondente.
- Carrossel de depoimentos, navegação manual e suporte a gesto de arrastar no celular.
- Reprodução e pausa do vídeo local.
- Validação do formulário de contato sem envio externo.
- Ausência de erros JavaScript e respostas HTTP de erro na página inicial testada.

As capturas finais foram renovadas após os ajustes visuais. O navegador visível também confirmou a primeira dobra local. Os resultados estão em `validation/results.json` e `validation/final-layout.json`.

## Correção da animação da galeria

A versão inicial foi enviada primeiro à branch `main`, preservando o commit de criação do repositório. Em uma alteração posterior, a troca instantânea de imagens foi substituída por cards que se deslocam lateralmente e expandem ao atravessar o centro. A implementação usa interpolação com mola, inclinação discreta, recorte interno e reciclagem de cards fora da área visível.

Inclui avanço automático somente enquanto a galeria está visível, seleção por clique, setas do teclado, arraste com mouse ou toque e atendimento a `prefers-reduced-motion`. As fotografias acompanham seus respectivos cards durante a transição. Não são trocadas dentro dos cards visíveis.

A verificação específica passou em 1440, 768 e 390 px: posição e expansão central, avanço automático, continuidade das imagens, teclado, clique, arraste e inércia, loop prolongado, toque no celular e trocas automáticas instantâneas com movimento reduzido. Não foram observados erros JavaScript ou rolagem horizontal. Resultado em `validation/gallery-results.json`. Os demais arquivos de validação registram a verificação geral anterior a esta correção.

## Continuidade do avanço automático

O temporizador avança os cards a cada 3,2 segundos enquanto a galeria está visível. A navegação manual reinicia esse prazo e o avanço automático continua em seguida. A liberação do mouse é capturada mesmo fora da galeria; uma interação interrompida por mudança de janela também é encerrada. Isso evita que o temporizador fique bloqueado por um gesto incompleto.

Com `prefers-reduced-motion`, as trocas automáticas continuam, mas são instantâneas, sem deslocamento, inclinação ou interpolação. A versão do script na página foi atualizada para solicitar o arquivo novo mesmo em navegadores que guardaram a versão anterior em cache.

A regressão que bloqueava o temporizador foi reproduzida antes da alteração. O teste dedicado verifica três avanços automáticos consecutivos, retomada após teclado, liberação do mouse fora da galeria, avanço automático em tablet e celular e trocas instantâneas com movimento reduzido. Resultado em `validation/autoplay-results.json`.

## Diferenças e limites

- Os ícones pequenos e a marca circular dos rótulos foram reconstruídos em CSS ou caracteres; não são todos os vetores exatos do original.
- A galeria e as animações de entrada/rolagem são implementações independentes. Ritmo, posição intermediária e alguns espaçamentos podem diferir do Framer.
- As páginas internas usam templates estáticos com conteúdo e imagens da referência. Foram verificadas quanto a navegação e integridade, mas **não receberam a mesma comparação visual detalhada da página inicial**. Algumas composições são simplificadas, sobretudo em Sobre e nos detalhes.
- O selo de plataforma “Made in Framer” não foi incorporado à implementação independente.
- Os textos das duas etapas inicialmente fechadas foram resumidos; não foi verificada equivalência integral desses estados no original.
- O mapa incorporado do contato não foi conectado. O endereço conserva o link público da referência.
- O formulário é uma demonstração local, sem backend, armazenamento ou envio. Nenhum sucesso de envio é simulado.

## Entrega e publicação

Projeto salvo no workspace, servidor local testado e histórico Git local criado. O servidor na porta 3000 foi configurado para reiniciar quando o ambiente acordar. Código enviado a https://github.com/devgustavotinti/arquiteto-archiva. Não houve publicação em domínio de produção.

As instruções de execução estão em `README.md`. Antes de publicar recursos da referência, confirme as licenças e substitua os contatos pelos destinos do seu projeto. Os direitos sobre as imagens, os textos, a marca e o vídeo permanecem com seus titulares.


## Tradução para português brasileiro

A página inicial e as 20 páginas internas foram traduzidas para português brasileiro, incluindo menus, botões, títulos, artigos, descrições de imagens, rótulos de acessibilidade, formulário, mensagens dinâmicas e metadados. O atributo de idioma passou a `pt-BR`. Nomes de pessoas, marcas e endereços próprios foram preservados; datas, notas e unidades foram localizadas sem alterar seus valores. As URLs das páginas continuam as mesmas.

A versão independente e a cópia publicada em `gustavotinti.pages.dev/projetos/arquiteto-archiva/` receberam os mesmos textos e scripts. A capa do projeto no portfólio também foi traduzida. O título dos serviços pode quebrar linha para acomodar o português sem sobreposição. Os arquivos de estilo e scripts recebem uma versão de cache nova.

Validação da tradução em `validation/pt-br-results.json`: 21 páginas por cópia, menus, vídeo, depoimentos, formulário e galeria automáticos verificados; layout conferido em 1440, 1200, 768 e 390 px. Sem textos conhecidos da interface original em inglês, erros JavaScript ou envio de mensagens nos testes.
