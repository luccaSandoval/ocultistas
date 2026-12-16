# Os Ocultistas

Uma equipe de agentes de IA que vive numa biblioteca 3D. Você conversa com eles pela página e vê cada um pensar, trabalhar e chamar os colegas.

| Agente | Função | Situação |
|---|---|---|
| Arcano | Planeja, delega e confere | Ativo |
| Alquimista | Cria e corrige código | Ativo |
| Vidente | Pesquisa na web com fontes | Ativa |
| Ampulheta | Rotinas agendadas | Em breve |
| Selo | Revisão e segurança | Em breve |

## Arquivos

- `index.html`: página, conversa, regras dos agentes e desenhos 2D
- `cena.js`: sala 3D, personagens e animações (three.js)
- `agentes/`: cópias dos agentes do Claude Code, que ficam em `~/.claude/agents/`
- `testes/`: servidor local e respostas simuladas

## Testar localmente

```bash
python3 testes/servidor.py
```

Abra <http://localhost:8767/teste>. As respostas são simuladas. As respostas reais e as conversas salvas só funcionam com a página publicada como artifact no claude.ai.

Sem WebGL, a página mostra os desenhos 2D. Para ver essa versão, abra `/teste?2d`.
