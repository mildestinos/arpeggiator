# Venancio Arpeggiator — aplicativo móvel

## Para instalar sem ferramentas de desenvolvimento

1. No Android, abra [Releases](https://github.com/mildestinos/arpeggiator/releases).
2. Baixe `Venancio-Arpeggiator-Android.apk` da versão mais recente, quando disponível.
3. Abra o APK. O Android pode solicitar autorização de instalação para o navegador ou gerenciador de arquivos. Instale somente se o arquivo veio do repositório oficial. Desative a autorização depois, se desejar.
4. Abra o Venancio Arpeggiator. Teste os timbres, controles e exportação.

O APK é uma compilação debug para avaliação. Não é a versão da Google Play. Assinaturas de teste podem mudar entre builds: atualização pode exigir desinstalar a versão anterior e perder dados locais. O SHA256 publicado permite verificar a integridade do arquivo.

## Android e iPhone via navegador (PWA)

Abra https://mildestinos.github.io/arpeggiator/simples/ e toque em Instalar aplicativo. No Android, também pode usar o menu do Chrome; no iPhone, Safari → Compartilhar → Adicionar à Tela de Início. Aguarde o carregamento integral antes de testar offline. O cache não compartilha dados com outros aplicativos.

## Compilação sem VS Code

O workflow `android.yml` prepara os arquivos de `simples/`, cria o projeto Capacitor 7 no executor Linux, compila o APK debug com Java 21, verifica o conteúdo e publica no GitHub Releases com SHA256. Também disponibiliza um artefato do Actions. Em Actions → Gerar aplicativo Android → Run workflow, é possível solicitar um novo build manualmente.

O projeto Android é gerado durante a compilação. O código-fonte web continua no diretório `simples/`; o diretório `mobile/` contém a configuração do Capacitor. Os arquivos sonoros são empacotados localmente. A exportação de MP3 e MIDI no aplicativo usa o compartilhamento do sistema (Filesystem e Share).

## iOS e lojas

A configuração Capacitor inclui a plataforma iOS, mas um IPA instalável requer compilação em macOS/Xcode, assinatura e conta Apple do titular. A publicação na Google Play exige pacote de distribuição, assinatura estável, conta do desenvolvedor e revisão de requisitos da loja. Nenhuma chave privada ou credencial deve ser adicionada ao repositório. A compilação de teste Android não substitui testes de áudio, latência, exportação e instalação em dispositivos físicos.
