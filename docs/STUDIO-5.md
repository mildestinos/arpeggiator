# Studio 5.0 — novidades

**[Abrir e testar o Venancio Studio 5.0 online](https://mildestinos.github.io/arpeggiator/)** — sem instalação.

Autor: Felipe Venâncio · Contato: [felipevenancio@gmail.com](mailto:felipevenancio@gmail.com).

## Espaço de trabalho

Selecione Automática, Studio ou Compacta na barra superior. O modo Studio amplia a interface em telas largas; em celulares ela permanece adaptativa. As cinco abas originais continuam disponíveis e foram adicionadas Biblioteca e MIDI.

## Projetos, favoritos e backups

Na Biblioteca, informe um nome e clique em Salvar como novo. O projeto fica armazenado localmente e separado dos demais. Ao abrir, confirme a substituição da sessão corrente. Use Atualizar projeto para salvar alterações no projeto selecionado. O backup JSON continua compatível com a estrutura da versão 4; o armazenamento de samples é separado. Não limpe os dados do navegador sem exportar o que deseja preservar.

Favorite o timbre atual e selecione um favorito posteriormente. O carregamento pelo painel de favoritos não inicia a reprodução.

## Timeline de cenas existentes

Em Música, salve cenas no banco e adicione-as ao Arranjo. A Timeline apresenta os compassos de início/fim de cada bloco. Clique num bloco para mover, alterar duração, duplicar ou remover; as alterações são refletidas no arranjo original. O bloco ativo é destacado durante o transporte original.

## Automação XY

Depois de gravar um movimento usando o painel original, visualize os pontos no novo gráfico. Selecione o índice e ajuste X/Y. A ferramenta apenas edita os pontos gravados; não cria um movimento novo.

## MIDI

Carregue um SMF 0 ou 1 próprio/autorizado, de até 16 MB e 200 mil eventos. O parser identifica pares completos note-on/note-off em tracks com PPQ, inclusive running status. Selecione a trilha e a página de até 160 notas; clique em um bloco ou selecione a nota na lista. A edição modifica altura e intensidade, mantendo os demais bytes e tempos. Não há reprodução do MIDI importado, inserção de notas, alteração da duração, ou reconstrução de notas incompletas. Alterações em notas sobrepostas podem afetar a interpretação no dispositivo de destino; revise o material editado. Exportar retorna somente o arquivo modificado pelo usuário.

Em MIDI Learn, conecte seu controlador e selecione o parâmetro desejado. Clique em Aprender próximo CC e mova o controle físico. O mapeamento é local, por canal e número CC. Remova mapeamentos indesejados. Esse recurso depende de Web MIDI e permissão explícita do navegador.

## Mixer e exportações

O espectro analisa a saída existente; os medidores individuais monitoram sinais das trilhas, sem modificar o caminho de áudio. Os controles existentes de stem WAV exportam uma trilha disponível por vez; samples ficam fora da renderização WAV offline da versão original. Não foi adicionada exportação zip em lote.

## Aplicativo offline

Instale pelo botão quando disponível ou pelo menu do navegador. O cache é preparado na primeira visita online via HTTPS/localhost. Reabra a página depois que os recursos forem baixados. Projetos e MIDI permanecem locais; a instalação e o funcionamento offline dependem das políticas do navegador. O arquivo HTML isolado não é mais suficiente: mantenha a pasta completa.
