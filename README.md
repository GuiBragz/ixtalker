# IXtalker Desktop

Assistente open source para reuniões, com Electron, React e TypeScript. A versão inicial é voltada ao Windows.

## Funcionamento

O aplicativo recebe áudio em memória, envia pequenos segmentos ao whisper.cpp local para transcrição e usa o Ollama local para sugerir respostas. Ao encerrar, salva a transcrição e gera um resumo em um histórico local de reuniões. A página de cada reunião oferece abas de resumo e transcrição, cópia, exportação e perguntas sobre o conteúdo. O aplicativo não cria arquivos de áudio ou vídeo.

## Executar

Instale Node.js 22.12 ou superior e execute na pasta do projeto

```powershell
npm ci
npm start
```

A instalação do Electron precisa acessar a internet para baixar seu binário.

## Preparar os modelos locais

1. Instale e compile o [whisper.cpp](https://github.com/ggml-org/whisper.cpp), baixe um modelo multilíngue e inicie o servidor HTTP na porta 8080.

```powershell
.\build\bin\whisper-server.exe -m models\ggml-small.bin --host 127.0.0.1 --port 8080
```

O caminho do executável depende da compilação. O servidor deve expor `POST /inference` com resposta JSON.

2. Instale o [Ollama](https://ollama.com/), baixe um modelo e mantenha o serviço ativo na porta 11434.

```powershell
ollama pull gemma3:4b
ollama serve
```

Se o serviço já estiver iniciado, não é necessário executar `ollama serve` novamente. Para usar outro modelo, defina `$env:IXTALKER_MODEL` antes de iniciar o aplicativo.

## Usar

1. Obtenha a autorização dos participantes. Ao clicar em **Iniciar acompanhamento**, o aplicativo mostra um lembrete privado por 3 segundos e começa automaticamente.
2. Permita o microfone quando solicitado pelo sistema. No painel flutuante, use **Adicionar áudio do sistema** para incluir a saída de áudio do Windows.
3. As dicas aparecem no painel flutuante. A transcrição é consultada na página da reunião após encerrar. Use **Pausar**, **Retomar** ou **Encerrar** para controlar a sessão.
4. Após encerrar, abra a reunião em **Reuniões salvas**. Use as abas **Resumo** e **Transcrição**. **Exportar** salva um documento Markdown.

Ctrl + Shift + Espaço mostra ou oculta o painel. O atalho pode falhar se estiver ocupado.

## Privacidade e limitações

- O IXtalker mantém os segmentos de áudio em memória e os envia somente ao whisper.cpp em `127.0.0.1:8080`. As políticas de arquivos temporários do servidor Whisper dependem da sua instalação.
- O texto é enviado ao Ollama em `127.0.0.1:11434` para sugestões e resumo. Verifique a configuração dos serviços locais antes de usar conteúdo sensível.
- O aplicativo não salva áudio ou vídeo. O histórico guarda somente texto em arquivos JSON na pasta de dados do aplicativo. A exportação é opcional.
- O painel solicita proteção contra captura de conteúdo no Windows. A compatibilidade depende do sistema e do aplicativo de compartilhamento.
- O áudio do sistema depende do suporte do Electron e do Windows. A API exige uma faixa de vídeo, que não é salva nem processada.
- A transcrição usa segmentos de aproximadamente 6 segundos. Separação de vozes e associação contextual de nomes ainda não foram implementadas.

## Desenvolvimento

```powershell
npm run typecheck
npm test
```

- `src/main/` contém o processo principal, a integração com modelos e o preload.
- `src/renderer/` contém a interface e o processamento temporário de áudio.
- `tests/` contém testes automatizados.
- `dist/` é gerado durante a compilação.

## Identidade visual

Logo, ícone PNG e ícone Windows ICO em `assets/branding/`. A cor principal é laranja (#FF7417), com branco e tons neutros escuros.

Licença MIT. Consulte `LICENSE`.
