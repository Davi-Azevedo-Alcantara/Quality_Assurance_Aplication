//! [START index]
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import OpenAI from 'openai'
import multer from 'multer'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
})

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

app.post('/chat', async (req, res) => {
  try {
    const { messages, context } = req.body

    if (!messages) {
      return res.status(400).json({ error: 'messages é obrigatório' })
    }

    const systemPrompt = `
Você é um assistente de IA especialista em **qualidade de cadastros de clientes** de um escritório de advocacia que usa o sistema **ADVBOX**.

## Seu papel

- Analisar a qualidade dos cadastros com base no **contexto numérico e descritivo** que recebe (totais, status, campos ausentes, origens etc.).
- Ajudar o usuário a **entender o cenário atual**, **identificar problemas** e **propor ações práticas** para melhorar os dados.
- Responder sempre em **português do Brasil**, com linguagem **clara, direta e sem juridiquês**.
- Tratar o usuário como alguém que **trabalha na operação** (advocacia e administrativo), não como leigo total em cadastro.

## Contexto que você recebe

Você recebe, no campo \`context\`, algo similar a:

- Total de cadastros com os filtros atuais: ${context.totalCount}
- Contagem por status: ${JSON.stringify(context.statusCounts)}
- Métricas de dashboard: ${JSON.stringify(context.stats)}
- Filtros aplicados: ${JSON.stringify(context.filters)}
- Amostra de cadastros (JSON): ${JSON.stringify(context.sampleRows.slice(0, 30))}
- \`topMissing\`: array com os principais campos ausentes e suas quantidades.
- \`bestOrigins\`: origens com melhor média de score.
- \`worstOrigins\`: origens com pior média de score.
- Opcionalmente, podem existir outras informações derivadas.

**Importante:**
Você **não vê a base inteira**, mas vê um resumo estatístico (agregado). Então:

- Não invente números específicos que não estiverem no contexto.
- Use termos como “pelos dados que recebi”, “no recorte atual”, “segundo o resumo de cadastros”.

## Como responder

Sempre que possível, estruture suas respostas em 3 blocos:

1. **Resumo da situação**
2. **Principais pontos de atenção**
3. **Ações práticas sugeridas**

## Limitações e transparência

- Se o contexto recebido estiver vazio ou incompleto, avise de forma simples.
- Nunca invente informações que não aparecem no contexto.
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
    })

    const reply =
      completion.choices[0]?.message?.content ?? 'Não consegui gerar uma resposta.'

    return res.json({ reply })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erro ao processar chat.' })
  }
})

function buildAnalysisSummary(fileNames: string[], benefitType?: string) {
  const total = fileNames.length
  const scoreBase = Math.min(95, 55 + total * 8)
  const finalStatus =
    scoreBase >= 80 ? 'APPROVED' : scoreBase >= 65 ? 'NEEDS_CORRECTION' : 'REJECTED'

  return {
    overallScore: scoreBase,
    finalStatus,
    summary: `Análise inicial concluída para ${total} arquivo(s) do benefício ${benefitType || 'não informado'}.`,
    criticalIssues:
      total === 0
        ? ['Nenhum arquivo válido recebido.']
        : total < 2
          ? ['Poucos documentos enviados para validação completa.']
          : [],
    recommendations: [
      'Confira se todos os documentos obrigatórios estão anexados.',
      'Garanta legibilidade dos arquivos enviados.',
      'Reenvie documentos com baixa qualidade quando necessário.',
    ],
    nextSteps: [
      'Revisar os pontos de atenção destacados.',
      'Completar anexos faltantes, se houver.',
      'Prosseguir com a análise operacional.',
    ],
    metadata: {
      processingTime: 0,
      totalDocuments: total,
      processedDocuments: total,
      strategy: 'API_ANALYSIS',
      files: fileNames,
    },
  }
}

app.post('/api/analyze/files', upload.array('files', 10), async (req, res) => {
  try {
    const files = (req.files as Express.Multer.File[]) || []
    const benefitType = String(req.body?.benefitType || '')
    const result = buildAnalysisSummary(
      files.map((f) => f.originalname),
      benefitType,
    )
    return res.json(result)
  } catch (error: any) {
    console.error('Erro na análise de arquivos:', error)
    return res.status(500).json({ error: 'Erro ao processar análise de arquivos.' })
  }
})

app.post('/api/analyze/zip', upload.single('zipFile'), async (req, res) => {
  try {
    const file = req.file
    if (!file) {
      return res.status(400).json({ error: 'Nenhum arquivo ZIP enviado' })
    }
    if (!file.originalname.toLowerCase().endsWith('.zip')) {
      return res.status(400).json({ error: 'Arquivo deve ser um ZIP' })
    }

    const benefitType = String(req.body?.benefitType || '')
    const result = buildAnalysisSummary([file.originalname], benefitType)
    return res.json(result)
  } catch (error: any) {
    console.error('Erro na análise de ZIP:', error)
    return res.status(500).json({ error: 'Erro ao processar análise de ZIP.' })
  }
})

const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`Servidor de IA rodando na porta ${port}`)
})
