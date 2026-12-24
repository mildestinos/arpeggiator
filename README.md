# Venancio Arpeggiator

**Instrumento musical digital de Felipe Venâncio, para tocar e explorar sons diretamente no navegador.**

## ▶ Teste agora — escolha sua versão

| **Simples** (base 3.5) | **Studio 5.0** | **Original 4.0** |
| :---: | :---: | :---: |
| [▶ ABRIR SIMPLES](https://mildestinos.github.io/arpeggiator/simples/) | [▶ ABRIR STUDIO](https://mildestinos.github.io/arpeggiator/) | [▶ ABRIR ORIGINAL](https://mildestinos.github.io/arpeggiator/original/) |
| Interface compacta, timbres de violão e baixo | Recursos avançados e curso prático | HTML original, sem alterações |

**Gratuito, direto no navegador, sem instalação.** Funciona no computador e no celular.

**Autor:** Felipe Venâncio · **Contato:** [felipevenancio@gmail.com](mailto:felipevenancio@gmail.com)

## Instalar no celular

- **Android (APK de teste):** [baixar o instalador](https://github.com/mildestinos/arpeggiator/releases/latest/download/Venancio-Arpeggiator-Android.apk) · [ver versões e checksum](https://github.com/mildestinos/arpeggiator/releases). O download fica disponível após a primeira compilação Android bem-sucedida. Não exige VS Code ou Android Studio.
- **Android/iPhone (PWA):** abra a [versão Simples](https://mildestinos.github.io/arpeggiator/simples/) e use **Instalar aplicativo**. No iPhone, Safari → Compartilhar → Adicionar à Tela de Início. Após o primeiro carregamento completo, a versão Simples pode abrir offline.
- O APK contém as amostras locais e a interface Simples; a exportação nativa usa o compartilhamento do sistema.
- APK debug para avaliação, não publicação em loja. Atualizações podem exigir desinstalar a versão de teste anterior (a assinatura poderá mudar, e dados locais serão perdidos). Para Google Play e App Store é necessária assinatura de distribuição e conta do titular.

**[Guia de instalação e compilação automatizada](docs/APP-MOBILE.md)** · [Builds Android](https://github.com/mildestinos/arpeggiator/actions/workflows/android.yml).

## Sobre as versões

- **Simples:** interface baseada no HTML 3.5 do autor, com amostras de violão e baixo geradas por IA (não gravações físicas). Selecione **Instrumentos**, escolha um timbre e toque as notas. Os sets de síntese originais e o carregamento de arquivos próprios continuam disponíveis. O Randomizer respeita o set escolhido. Não há API externa de áudio durante o uso.
- **Studio 5.0:** arpejador, sintetizador, sequenciador, mixer, automação XY, cenas e edição de MIDI importado. Inclui biblioteca de projetos e curso prático.
- **Original 4.0:** HTML original enviado por Felipe Venâncio, preservado byte a byte, sem os recursos ou créditos adicionados ao Studio 5.0.

Use um navegador moderno e toque no botão de reprodução ou nos controles do instrumento para habilitar o áudio.

**[Comece o curso prático — 10 exercícios](https://mildestinos.github.io/arpeggiator/#aprender)** · [Guia de exercícios no GitHub](docs/EXERCICIOS.md) · [Guia Studio 5.0](docs/STUDIO-5.md).

## Aprender

A aba **Aprender** reúne dez exercícios progressivos (80 minutos), navegação para os módulos e progresso salvo no navegador. O guia completo também está disponível em [docs/EXERCICIOS.md](docs/EXERCICIOS.md).

## Executar localmente (opcional)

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

## Evolução do original 4.0

- HTML único reorganizado em estilos, motor preservado e módulos separados.
- Interface adaptativa desktop/celular e biblioteca de projetos e timbres favoritos.
- Timeline de cenas, edição visual de automação XY, importação e edição de eventos MIDI existentes.
- Medidores e espectro do mixer, MIDI Learn e suporte a instalação PWA/cache offline.
- Área Aprender com exercícios, documentação técnica e controle local de progresso.
- Repositório público, histórico de versões, testes automatizados, GitHub Pages e créditos de Felipe Venâncio.

O motor musical e as funcionalidades originais foram preservados.

## Arquitetura

```text
index.html
css/base.css             # estilos extraídos da versão 4.0
css/studio.css           # layout e novos componentes
src/engine.js            # motor original e interface da 4.0
src/lamejs-1.2.1.js      # codificador de terceiros incorporado
src/midi-tools.js        # parser/editor de MIDI importado
src/studio.js            # biblioteca, timeline, controles e análise visual
src/learning.js          # curso prático e progresso local
service-worker.js
manifest.json
assets/
docs/
scripts/
tests/
```

## Documentação

- [Curso prático — 10 exercícios](docs/EXERCICIOS.md)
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

O Studio está publicado no GitHub Pages: <https://mildestinos.github.io/arpeggiator/>. A hospedagem é estática, e novas alterações em `main` disparam o fluxo automático de publicação. O status pode ser acompanhado na aba [Actions](https://github.com/mildestinos/arpeggiator/actions). Para publicar manualmente, use **Actions → Publicar Studio no GitHub Pages → Run workflow**.

## Dados e licenças

Os projetos e favoritos ficam no navegador; faça backups JSON. Samples continuam no IndexedDB e não são incluídos no backup. A versão de projeto JSON permanece 4 para compatibilidade. Nenhuma licença geral foi definida pelo responsável; consulte os avisos da dependência incorporada. A versão 4.0 original fica preservada no histórico Git.
