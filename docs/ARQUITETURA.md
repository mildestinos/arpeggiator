# Arquitetura técnica

A estratégia inicial conserva o arquivo original integralmente, sem refatorações funcionais.

## Stack

- HTML5 e CSS incorporados: interface responsiva e tema claro/escuro.
- JavaScript sem framework: estado, interface, transporte, agendamento, sequenciador e exportação.
- Web Audio API: síntese, processamento, grafo de mixagem e renderização offline.
- Canvas: visualização da forma de onda e atividade das notas.
- IndexedDB: coleção de samples locais.
- localStorage: memórias e projeto.
- Web MIDI API: interface com dispositivos externos quando disponível.
- lamejs 1.2.1 incorporado: codificação MP3.

## Fluxo de execução

```mermaid
flowchart TD
    UI[Controles da interface] --> ST[Estado e configuração]
    ST --> SEQ[Transporte e sequenciador]
    SEQ --> AUDIO[Web Audio]
    AUDIO --> MIX[Mixer e efeitos]
    MIX --> OUT[Saída de áudio]
    MIX --> REC[Gravação MP3]
    ST --> OFF[Renderização WAV offline]
    SEQ --> MIDI[MIDI]
    ST --> SAVE[Projeto JSON e localStorage]
    DB[Samples em IndexedDB] --> AUDIO
```

## Organização do HTML

O primeiro script contém a biblioteca de codificação MP3. O segundo contém a lógica do instrumento: campo harmônico, timbres, motor e agendamento, interface, presets, exportadores, samples, sequenciador, mixer, arranjo e persistência.

O arquivo não necessita de CDN para obter esses scripts. Não há backend de aplicação nem banco de dados remoto na implementação fornecida.

## Persistência e portabilidade

- `venancio4-slots`: banco de memórias no localStorage.
- `venancio4-project`: documento de projeto da versão 4 no localStorage.
- `venancio-samples`: banco IndexedDB da coleção de samples, com disponibilidade sujeita às permissões e quotas do navegador.

Os dados do navegador são segregados por origem e perfil. O JSON é o mecanismo de portabilidade de configurações entre origens; a coleção de samples deve ser transferida separadamente. Não use o repositório para guardar gravações pessoais ou samples sem autorização.

## Qualidade e evolução

A validação estática usa Node.js para compilar os scripts sem executá-los. Testes manuais ainda devem cobrir áudio em desktop e mobile, estabilidade do transporte, exportações, MIDI externo e integridade dos backups.

Sugestões de evolução (não implementadas nesta estruturação): modularizar a lógica por responsabilidade, definir testes de regressão, ampliar a acessibilidade e auditar a licença da dependência incorporada.
