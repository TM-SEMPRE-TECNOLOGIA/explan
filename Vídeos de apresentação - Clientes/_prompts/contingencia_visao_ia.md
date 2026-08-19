# Guia de Contingência: Falha no MCP de Visão + Fallback Gemini

## Diagnóstico Rápido

```bash
# 1. API está de pé? (bypassa o MCP)
curl -s https://openrouter.ai/api/v1/models | head -c 100

# 2. MCP server rodando?
hermes mcp list | grep -i vision

# 3. Health check
hermes mcp test openrouter-vision 2>&1

# 4. Testar API direta (sem MCP)
curl -s https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"google/gemini-2.5-flash","messages":[{"role":"user","content":"ping"}]}' | head -c 200
```

**Se `health_check` retornou OK** (como vimos: `api_key_valid: true, models_cached: 367`) → o problema é **MCP local**, não a API.

---

## Causa Raiz do Erro

```
401 Missing Authentication header — Missing Authentication header
```

Esse erro NÃO é de crédito, NÃO é de chave, NÃO é de modelo. É:

1. **MCP server local caiu** (processo morreu, timeout na discovery, etc)
2. **Proxy/SSL blocking** no Windows (antivírus, firewall)
3. **Cache de MCP corrompido** (raro mas acontece)

**Comprovação**: rodamos `health_check` e deu OK, mas 2 segundos depois `analyze_image` deu 401. O MCP server perdeu conexão entre uma tool call e outra.

---

## Solução Imediata (30 segundos)

Se o MCP cair de novo:

```bash
# Resetar sessão (recarrega MCP tools)
/reset

# Se não resolver, mata e recria o server manual
hermes mcp list
hermes gateway restart
```

---

## Fallback via Gemini (Google AI Studio)

### Status da Chave

| Teste | Resultado |
|-------|-----------|
| Listar modelos | ✅ OK (50 modelos disponíveis) |
| Texto `gemini-2.5-flash` | ❌ Quota free tier esgotada (429) |
| Texto `gemini-2.5-flash-image` | ❌ Quota free tier esgotada (429) |
| Texto `gemini-2.0-flash` | ❌ Quota free tier esgotada (429) |

A chave é **válida** mas a cota gratuita diária foi atingida. Reseta automaticamente no próximo dia.

### Modelos de Visão Disponíveis (quando quota resetar)

- `gemini-2.5-flash-image` ← **recomendado** para análise de imagens
- `gemini-2.5-flash` ← multimodal (texto + imagem)
- `gemini-2.0-flash` ← fallback
- `gemini-3.1-flash-image` ← preview mais recente

### Setup do MCP Gemini

```bash
# Adicionar como MCP server HTTP (quando a quota estiver disponível)
hermes mcp add gemini-vision \
  --url "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent" \
  --auth header

# OU via npx (mais robusto - instala um pacote MCP)
hermes mcp add gemini-vision \
  --command npx \
  --env GEMINI_API_KEY=AQ.Ab8RN6J29cXdK_sUPRYcmldHNh931fZncFRfUurWbhsS0H-DSg \
  --args "-y gemini-mcp@1.0.2"
```

### Fallback Direto via Curl (sem MCP)

Se precisar analisar uma imagem AGORA e o MCP estiver offline:

```bash
# 1. Base64 da imagem
BASE64=$(base64 -w0 "/caminho/da/imagem.jpg")

# 2. Chamar Gemini direto
curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=AQ.Ab8RN6J29cXdK_sUPRYcmldHNh931fZncFRfUurWbhsS0H-DSg" \
  -H 'Content-Type: application/json' \
  -X POST \
  -d "{
    \"contents\": [{
      \"parts\": [
        {\"text\": \"Analyze this architectural visualization frame. Describe: camera angle, composition, lighting, materials, depth of field.\"},
        {\"inlineData\": {\"mimeType\": \"image/jpeg\", \"data\": \"$BASE64\"}}
      ]
    }]
  }" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['candidates'][0]['content']['parts'][0]['text'])"
```

---

## Fallback Sem API de Visão (100% local)

Quando **nenhuma** API de visão estiver disponível:

### Para vídeos:
```bash
ffmpeg -i "video.mp4" -vf "fps=1/5" -frames:v 6 "frame_%02d.jpg" -y
# Depois: inspecionar manualmente ou descrever o que vê
```

### Para PDFs (plantas, documentos):
```bash
# Extrair texto
pdftotext planta.pdf -

# Extrair imagens do PDF
pdfimages -j planta.pdf output_dir/
```

### Análise via metadados ffprobe (vídeos):
```bash
ffprobe -v error -show_entries format=duration,size,bit_rate \
  -show_entries stream=codec_name,width,height,r_frame_rate \
  video.mp4
```

### Pipeline completo sem visão:
1. Extrair frames via ffmpeg
2. Extrair texto de PDFs
3. Descrever manualmente (ou pedir pro cliente descrever)
4. Alimentar a pauta com essas descrições

---

## Documento de Contingência no Prompt Hermes

Adicione esta instrução ao final do prompt do Diretor Criativo:

```
## FALLBACK DE VISÃO
Caso a ferramenta analyze_image/analyze_video esteja indisponível:
1. Peça ao usuário para descrever o frame/imagem em detalhes
2. Use a descrição textual para criar a pauta mesmo assim
3. Inclua [VERIFICAR VISUALMENTE] nos pontos que precisam de confirmação visual
4. Priorize prompts genéricos que funcionam sem referência visual exata
```

---

## Histórico: O Que Aprendemos Neste Projeto

| Data | Problema | Resolução |
|------|----------|-----------|
| 29/07/2026 | `mcp__openrouter_vision` deu 401 Missing Auth Header | API tava OK (health=367 models), MCP local caiu. `/reset` + `hermes gateway restart` resolveria |
| 29/07/2026 | Gemini API key com quota esgotada (429) | Chave válida, cota free diária atingida. Aguardar reset ou ativar billing |

---

*Documento mantido em: `_prompts/contingencia_visao_ia.md`*
*Atualizado em: 29/07/2026*
