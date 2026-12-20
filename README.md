# IXtalker Desktop

Primeira etapa de um assistente open source para reuniões. Aplicativo Electron com React e TypeScript, voltado inicialmente ao Windows.

## Executar

Instale o Node.js 22.12 ou superior. No terminal, dentro desta pasta

```powershell
npm ci
npm start
```

A instalação do Electron precisa acessar a internet para baixar seu binário. O comando de início compila a interface e abre o aplicativo.

## Testar

1. Clique em **Iniciar acompanhamento**.
2. O aplicativo mostra um lembrete privado durante a contagem de 3 segundos. É possível cancelar nesse período.
3. Ao zerar, o painel flutuante abre e solicita acesso ao microfone pelo sistema operacional.
4. No painel, clique em **Adicionar áudio do sistema** para tentar capturar o áudio de saída no Windows.
5. Use **Pausar** no painel ou controle a sessão pela janela principal. Encerre pela janela principal.
6. Abra a pasta de gravações pela janela principal para conferir os arquivos WebM.

Ctrl + Shift + Espaço mostra ou oculta o painel flutuante. Se o atalho já estiver em uso, o registro pode falhar.

O lembrete não exige confirmação e a captura começa automaticamente após a contagem. Cabe ao usuário obter a autorização dos participantes antes de iniciar e cumprir as regras aplicáveis.

## Privacidade e limitações

- As gravações são gravadas na pasta de dados do aplicativo no dispositivo. O áudio é salvo em segmentos de pausa/retomada.
- O painel solicita proteção contra captura de conteúdo no Windows. A eficácia depende da versão do Windows e do aplicativo de compartilhamento. Teste no ambiente real.
- O áudio do sistema depende do suporte do Electron e do Windows. A captura de vídeo exigida pela API não é salva nem processada.
- As permissões do sistema operacional continuam necessárias.
- Transcrição, separação de vozes, nomes contextuais, IA, histórico pesquisável e instalador ainda não foram implementados.
- Não há envio de áudio a serviços externos nesta versão.

## Desenvolvimento

```powershell
npm run typecheck
npm test
```

- `src/main/` contém o processo principal, a máquina de estados e o preload.
- `src/renderer/` contém a interface React e a captura de áudio.
- `tests/` contém testes da máquina de estados.
- `dist/` é gerado durante a compilação.

Licença MIT. Consulte `LICENSE`.

## Identidade visual

Logo, ícone PNG e ícone Windows ICO em `assets/branding/`. A cor principal é laranja (#FF7417), com branco e tons neutros escuros.
