# Venancio Arpeggiator 4.0

Instrumento musical experimental para navegador: sintetizador, arpejador, sequenciador de passos, mixer e organizador de cenas, com interface em português. Voltado à exploração sonora, performance e produção musical.

## Comece aqui

- [Aplicação (index.html)](index.html) — código-fonte do instrumento.
- [Manual de uso](docs/GUIA-DE-USO.md) — controles e fluxo de trabalho.
- [Arquitetura técnica](docs/ARQUITETURA.md) — organização, armazenamento e integração MIDI.
- [Histórico da versão](CHANGELOG.md)
- [Como contribuir](CONTRIBUTING.md)

## Recursos da versão 4.0

| Módulo | Recursos |
| --- | --- |
| Tocar | Notas, Hold, BPM, timbres, pad XY, Randomizer, mutação, travas, desfazer/refazer e samples locais |
| Arpejo | Tonalidade, escalas, graus, oitavas, padrões, divisão, gate, swing, humanização e progressões |
| Ritmo | Sequenciador de até 16 passos por trilha, baixo, bumbo, caixa e chimbal; intensidade, probabilidade e repetições |
| Mixer | Volume, panorama, mute/solo, master, equalização, efeitos e dinâmica |
| Música | 16 cenas, arranjo em loop, combinação e morph de cenas, exportação e projeto JSON |

## Executar localmente

Não é necessário instalar dependências da aplicação, compilar ou configurar um servidor de backend. Use um navegador moderno com JavaScript e Web Audio.

```bash
git clone https://github.com/mildestinos/arpeggiator.git
cd arpeggiator
```

Abra o arquivo `index.html` no navegador. Para uma origem local consistente (recomendado para persistência), use Python:

```bash
python -m http.server 8000
```

Acesse <http://localhost:8000> (no Windows, use `py -m http.server 8000` se necessário).

O áudio é habilitado após interação do usuário. Recursos de armazenamento, download e MIDI dependem do navegador; para MIDI externo, prefira HTTPS ou localhost em navegador compatível com Web MIDI.

## Publicar no GitHub Pages

O projeto está preparado para hospedagem estática. No GitHub, em **Settings → Pages**, selecione **Deploy from a branch**, branch **main**, pasta **/(root)** e salve. Depois da publicação, o endereço esperado é:

<https://mildestinos.github.io/arpeggiator/>

A URL só estará disponível depois que o Pages tiver sido configurado e concluído a publicação. Não há etapa de build.

## Arquivos e formatos

- MP3: gravação da execução ao vivo (codificador incorporado).
- WAV: renderização estéreo da cena atual, mix ou trilha selecionada, 16 ou 24 bits.
- MIDI: exportação de padrão ou da execução registrada e integração com dispositivos compatíveis.
- JSON: backup das configurações, cenas, arranjos e histórico; os arquivos de sample não são incorporados ao JSON.

Os presets e o projeto são persistidos localmente. Faça backup antes de limpar os dados do navegador ou mudar de domínio. Use somente samples para os quais possui os direitos necessários.

## Estrutura

```text
arpeggiator/
├── index.html                 # Aplicação original completa
├── README.md                  # Visão geral e instalação
├── CHANGELOG.md               # Histórico
├── CONTRIBUTING.md            # Orientações de colaboração
├── THIRD_PARTY_NOTICES.md     # Nota sobre dependência incorporada
├── .gitignore
├── .nojekyll
├── docs/
│   ├── GUIA-DE-USO.md
│   └── ARQUITETURA.md
└── scripts/
    └── check.mjs              # Verificação estática de sintaxe
```

## Validação

Com Node.js instalado, execute `node scripts/check.mjs` para verificar a sintaxe dos scripts incorporados. Isso não substitui os testes manuais de áudio, exportação, MIDI ou compatibilidade móvel.

## Direitos e dependências

O código da aplicação é o HTML original fornecido para este repositório. Nenhuma licença geral do projeto foi atribuída nesta publicação; consulte o responsável antes de reutilizar ou redistribuir o código. O codificador MP3 incorporado é identificado como lamejs 1.2.1; veja [avisos de terceiros](THIRD_PARTY_NOTICES.md).
