# Guia de uso — controles originais Venancio

Para os novos recursos, consulte [Studio 5.0](STUDIO-5.md).

## Primeiro acesso

Abra o instrumento no navegador. O som depende de uma interação explícita; comece com o volume baixo. Os controles de reprodução ficam no cabeçalho e as cinco abas originais organizam a interface. Consulte os indicadores de posição, acorde e estado.

## Tocar

- Selecione notas nos oito botões e use o transporte para tocar ou parar. Hold mantém as notas selecionadas.
- Escolha set, timbre e padrão de arpejo; ajuste BPM e oitavas.
- Mova o ponto do pad XY para modificar os parâmetros atribuídos aos eixos. Configure trajetórias e automação na seção de movimento.
- Randomizer altera parâmetros livres; as travas preservam os selecionados. Mutar faz uma alteração parcial, controlada pela intensidade da mutação. Use Desfazer/Refazer e o histórico para recuperar configurações.
- Na seção Sample, carregue arquivos de áudio locais autorizados, sorteie o sample, pare ou limpe a coleção. O código limita a coleção a 60 arquivos.

## Arpejo

Escolha tonalidade, escala e grau. A seção Melodia oferece padrões, oitavas, divisão rítmica, ordem personalizada, gate, swing e humanização. A seção Progressão harmônica permite controlar os graus e a duração em compassos. Em padrões personalizados, as posições são numeradas a partir de 1.

## Ritmo

O editor de passos disponibiliza trilhas de arpejo, baixo, bumbo, caixa e chimbal. Ative a trilha, selecione seu comprimento e alterne os passos. No editor, controle intensidade, probabilidade, repetições, acento e slide quando aplicável. Os controles de batida e baixo também podem operar sem editar cada passo.

## Mixer

Ajuste volume e panorama das seis trilhas (arpejo, baixo, bumbo, caixa, chimbal e sample). M silencia; S coloca em solo. Controle o master e os efeitos, como sidechain, reverb, feedback, chorus, phaser, flanger, bitcrusher, saturação e equalização. Evite níveis excessivos.

## Música

### Cenas e arranjo

1. Nomeie uma cena, pressione Salvar e escolha uma das 16 memórias.
2. Recupere uma memória para editar ou salve em outra posição para duplicar.
3. Defina a quantização da troca de cenas.
4. Adicione cenas ao arranjo e ajuste a duração de cada uma. Use o transporte de arranjo para percorrer a sequência em loop.
5. Em DNA musical, selecione duas cenas diferentes para combinar parâmetros ou experimentar o controle Morph.

### Exportações

| Formato | Finalidade |
| --- | --- |
| MP3 | Gravação da sessão ao vivo; os samples reproduzidos fazem parte da gravação |
| WAV | Renderização estéreo de cena, mix ou trilha disponível; 1, 2, 4, 8 ou 16 compassos e 16/24 bits |
| MIDI padrão | Eventos do padrão atualmente configurado |
| MIDI tocado | Eventos da execução registrada, quando houver dados |
| Projeto JSON | Backup e transferência de cenas, arranjo e configurações (sem arquivos de sample) |

Para backup, baixe o Projeto JSON periodicamente. Importe um JSON compatível com a versão 4 somente de uma origem confiável: a restauração substitui cenas e arranjo após confirmação.

### MIDI externo

Em Música → MIDI externo, conecte o dispositivo e autorize o navegador. Selecione entrada/saída disponíveis. As notas MIDI 60 a 67 mapeiam os oito botões; a saída utiliza canais 1, 2 e 10 para arpejo, baixo e bateria. O suporte depende do navegador e do dispositivo.

## Solução de problemas

- **Sem som:** interaja com o instrumento, confira o transporte, master, mute/solo e volume do sistema.
- **MIDI indisponível:** verifique navegador, conexão, permissão e origem segura (HTTPS/localhost).
- **Cenas desaparecidas:** verifique se está usando o mesmo perfil e origem; restaure o JSON salvo.
- **Exportação lenta:** reduza o número de compassos do WAV e feche outras abas.
- **Samples ausentes:** o JSON não contém os arquivos; carregue novamente os originais autorizados.
