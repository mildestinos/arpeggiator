# Venancio Arpeggiator Studio 5.0

Instrumento digital em português para navegador. A nova edição reorganiza a versão 4.0, preserva o motor musical original e adiciona ferramentas de edição visual e gestão de projetos.

## Executar

```bash
git clone https://github.com/mildestinos/arpeggiator.git
cd arpeggiator
python -m http.server 8000
```

Acesse <http://localhost:8000>. No Windows, use `py -m http.server 8000` se necessário. Não há build ou dependências npm para usar o instrumento. O áudio depende de uma interação do usuário. Web MIDI e instalação PWA dependem do navegador e de origem segura (HTTPS/localhost).

## Novidades 5.0

| Recurso | Implementação |
|---|---|
| Studio / compacta | Layout responsivo, seleção manual ou automática |
| Biblioteca | Projetos locais independentes, atualização, exportação JSON e favoritos |
| Timeline | Visualização de cenas existentes, duração, posição, duplicação e remoção de blocos |
| Piano Roll | Importação de SMF 0/1, visualização paginada e edição de altura/intensidade de notas existentes |
| Automação XY | Visualização e ajuste de pontos de movimentos já gravados |
| Mixer | Espectro da saída e medidores dos canais existentes |
| MIDI Learn | Associação de CC a BPM, Gate, Swing, Master, Reverb e Feedback |
| PWA | Manifesto, ícones, cache dos arquivos estáticos e suporte offline após a primeira visita online |
| Qualidade | Validação estática, testes unitários de importação/edição de MIDI e teste de interface preparado |

O importador MIDI **não reproduz o arquivo, não cria notas e não altera seus tempos**. Permite revisar e editar pares completos de eventos existentes e exportar o arquivo com as modificações. Use somente arquivos próprios, licenciados ou autorizados. WAV por instrumento, MP3 da sessão e MIDI da execução permanecem disponíveis nos controles originais.

## Arquitetura

```text
index.html
css/base.css             # estilos extraídos da versão 4.0
css/studio.css           # layout e novos componentes
src/engine.js            # motor original e interface da 4.0
src/lamejs-1.2.1.js      # codificador de terceiros incorporado
src/midi-tools.js        # parser/editor de MIDI importado
src/studio.js            # biblioteca, timeline, controles e análise visual
service-worker.js
manifest.json
assets/
docs/
scripts/
tests/
```

## Documentação

- [Guia de uso](docs/GUIA-DE-USO.md)
- [Arquitetura](docs/ARQUITETURA.md)
- [Guia das novidades Studio](docs/STUDIO-5.md)
- [Changelog](CHANGELOG.md)
- [Contribuir](CONTRIBUTING.md)
- [Avisos de terceiros](THIRD_PARTY_NOTICES.md)

## Validação

```bash
node scripts/check.mjs
node --test tests/midi.test.cjs
```

Para executar o teste de interface, instale opcionalmente o Playwright (`npm install --no-save --package-lock=false @playwright/test@1.51.1`, depois `npx playwright install chromium`) e execute `npx playwright test`. Não se inicia áudio nesses testes de interface. Exportação, MIDI físico, PWA e áudio continuam sujeitos a testes manuais em dispositivos reais.

## Publicação

O endereço esperado após habilitar o GitHub Pages é <https://mildestinos.github.io/arpeggiator/>. A hospedagem é estática. Com acesso administrativo ao repositório, selecione **Settings → Pages → Source → GitHub Actions** para usar o fluxo de publicação automatizada; execute **Actions → Publicar Studio no GitHub Pages → Run workflow**. Alternativamente, selecione deploy por branch `main`, pasta raiz. O site só estará online depois que o Pages for habilitado e a publicação concluída.

## Dados e licenças

Os projetos e favoritos ficam no navegador; faça backups JSON. Samples continuam no IndexedDB e não são incluídos no backup. A versão de projeto JSON permanece 4 para compatibilidade. Nenhuma licença geral foi definida pelo responsável; consulte os avisos da dependência incorporada. A versão 4.0 original fica preservada no histórico Git.
