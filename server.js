import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenerativeAI } from '@google/generative-ai'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

/* ==============================
   CORS CORRIGIDO (IMPORTANTE)
============================== */
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://sfl-app.com.br'
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.options('*', cors())

app.use(express.json({ limit: '10mb' }))

/* ==============================
   VALIDAÇÃO
============================== */
if (!process.env.GEMINI_API_KEY) {
  throw new Error('Faltando GEMINI_API_KEY no .env')
}

/* ==============================
   GEMINI
============================== */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash'
})

/* ==============================
   TESTE
============================== */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'IA Gemini online 🚀'
  })
})

/* ==============================
   RELATÓRIO IA
============================== */
app.post('/api/ia/relatorio', async (req, res) => {
  try {
    const dados = req.body

    const prompt = `
Você é um especialista em marketing para delivery de comida.

Analise os dados abaixo e gere um relatório prático e direto:

${JSON.stringify(dados, null, 2)}

Responda com:

1. Resumo da situação
2. Melhor horário de venda
3. Produto com maior potencial
4. Combos sugeridos
5. Mensagens prontas para WhatsApp
6. Ações imediatas (HOJE)
7. Estratégia para aumentar ticket médio

Se os dados forem poucos, seja inteligente e estratégico.
`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    res.json({
      success: true,
      data: text
    })
  } catch (err) {
    console.error('Erro RELATORIO:', err)

    res.status(500).json({
      success: false,
      message: err.message || 'Erro ao gerar relatório IA'
    })
  }
})

/* ==============================
   CHAT IA
============================== */
app.post('/api/ia/chat', async (req, res) => {
  try {
    const { pergunta, message, dados } = req.body

    const textoPergunta = pergunta || message

    if (!textoPergunta) {
      return res.status(400).json({
        success: false,
        message: 'Pergunta não enviada'
      })
    }

    const prompt = `
Você é um ASSISTENTE IA PROFISSIONAL de marketing para delivery.

Dados da loja:
${JSON.stringify(dados || {}, null, 2)}

Pergunta:
${textoPergunta}

Responda de forma direta, prática e estratégica.
`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    res.json({
      success: true,
      data: text
    })
  } catch (err) {
    console.error('Erro CHAT:', err)

    res.status(500).json({
      success: false,
      message: err.message || 'Erro ao responder IA'
    })
  }
})

/* ==============================
   START
============================== */
app.listen(PORT, () => {
  console.log(`🔥 IA Gemini rodando em http://localhost:${PORT}`)
})