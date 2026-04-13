// src/components/ChatSidebar.tsx
import { useState } from 'react'
import type { DashboardStats, Status, QualityRow } from '../types/dashboard'
import type { Filters } from './FiltersBar'
import ReactMarkdown from 'react-markdown'
import { BotMessageSquare, User } from 'lucide-react';

interface ChatContext {
  stats: DashboardStats
  totalCount: number
  statusCounts: Record<Status, number>
  filters: Filters
  sampleRows: QualityRow[]
}

interface ChatSidebarProps {
  open: boolean
  onClose: () => void
  context: ChatContext
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export function ChatSidebar({ open, onClose, context }: ChatSidebarProps) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  // agora aceita um texto opcional (usado pelas sugestões)
const sendMessage = async (textOverride?: string) => {
  const text = (textOverride ?? input).trim()
  if (!text || loading) return

  const userMsg: ChatMessage = { role: 'user', content: text }
  
  if (!userMsg.content) {
    console.error('Mensagem não válida');
    return;  // Impede a requisição de ser feita se não houver conteúdo
  }

  const messagesToSend = [...messages, userMsg]

  setMessages(messagesToSend)
  setInput('')
  setLoading(true)

  try {
    const response = await fetch(`${apiBaseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messagesToSend,
        context,
      }),
    })

    const json = await response.json()

    if (!json || !json.reply) {
      console.error('Resposta da IA inválida', json);
      return;
    }

    const botMsg: ChatMessage = {
      role: 'assistant',
      content: json.reply ?? 'Resposta da IA indisponível.',
    }

    setMessages(prev => [...prev, botMsg])
  } catch (err) {
    console.error('Erro ao enviar mensagem', err)
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: 'Erro ao consultar a IA. Tente novamente mais tarde.',
      },
    ])
  } finally {
    setLoading(false)
  }
}

  // Enviar uma das sugestões prontas
  const handleQuickAsk = (text: string) => {
    if (loading) return
    sendMessage(text)
  }

return (
    <div
      className={`fixed inset-0 z-50 flex ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`
          ml-auto h-full w-full max-w-lg
          bg-slate-950/95
          border-l border-slate-800 shadow-2xl
          transform transition-transform duration-300
          ${open ? 'translate-x-0' : 'translate-x-full'}
          flex flex-col
        `}
      >
      {/* HEADER */}
      <div className="p-6 border-b border-slate-800 bg-linear-to-r from-indigo-600/25 via-indigo-500/10 to-transparent flex items-center justify-between">
        <div className="flex items-top gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-tr from-indigo-400 to-violet-500 text-white text-2xl shadow-lg">
            ⚡
          </span>
          <div>
            <h2 className="text-xl font-semibold text-white">Chat com IA</h2>
            <p className="text-xs text-slate-300">
              Assistente focado em qualidade e análise de cadastros
            </p>

            {/* NOVO: badge com contexto */}
            <div className="mt-1 flex flex-wrap gap-2 text-[0.7rem]">
              <span className="inline-flex items-center rounded-full bg-slate-900/60 px-2 py-0.5 text-slate-300 border border-slate-700/70">
                {context.totalCount.toLocaleString('pt-BR')} cadastros no recorte atual
              </span>
            </div>
          </div>
        </div>

        <button
          className="text-slate-300 hover:text-white text-2xl"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

        {/* DICAS / SUGESTÕES RÁPIDAS */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-800">
          <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">
            Sugestões de perguntas
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                handleQuickAsk(
                  'Me dê um resumo da qualidade geral dos cadastros com os filtros atuais.'
                )
              }
              className="
                text-[0.75rem] px-3 py-1.5 rounded-full
                bg-slate-900 border border-slate-700/80
                text-slate-200 hover:border-indigo-500 hover:bg-slate-800
                transition-colors
              "
            >
              Resumo da situação geral
            </button>

            <button
              type="button"
              onClick={() =>
                handleQuickAsk(
                  'Quais são as origens com pior média de score e o que você recomenda fazer?'
                )
              }
              className="
                text-[0.75rem] px-3 py-1.5 rounded-full
                bg-slate-900 border border-slate-700/80
                text-slate-200 hover:border-indigo-500 hover:bg-slate-800
                transition-colors
              "
            >
              Origens com pior média
            </button>

            <button
              type="button"
              onClick={() =>
                handleQuickAsk(
                  'Quais campos estão mais ausentes nos cadastros e quais ações práticas você sugere para melhorar?'
                )
              }
              className="
                text-[0.75rem] px-3 py-1.5 rounded-full
                bg-slate-900 border border-slate-700/80
                text-slate-200 hover:border-indigo-500 hover:bg-slate-800
                transition-colors
              "
            >
              Campos mais ausentes & ações
            </button>
          </div>
        </div>

      {/* MENSAGENS */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-sm text-slate-400 mb-2">
            Comece com uma das sugestões acima ou faça uma pergunta livre
            sobre os cadastros, scores, origens ou campos ausentes.
          </div>
        )}

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user'

            // renderiza markdown
          return (
            <div
              key={idx}
              className={`flex gap-3 ${
                isUser ? 'justify-end' : 'justify-start'
              }`}
            >
              {/* Avatar */}
              {!isUser && (
                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/80 text-white text-sm">
                  <BotMessageSquare size={20} />
                </div>
              )}

              <div
                className={`
                  max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-md
                  ${isUser ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-50'}
                `}
              >
                {/* Etiqueta superior */}
                <div className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wide opacity-70">
                  {isUser ? 'Você' : 'Assistente IA'}
                </div>

                {/* Conteúdo em Markdown (já com sua lógica atual) */}
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown
                  components={{
                    p: ({ node, ...props }) => (
                      <p className="mb-1 last:mb-0" {...props} />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong
                        className="font-semibold text-indigo-100"
                        {...props}
                      />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className="list-disc ml-4 space-y-1" {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol className="list-decimal ml-4 space-y-1" {...props} />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="mb-1" {...props} />
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
                </div>
              </div>

              {/* Avatar do usuário (opcional) */}
              {isUser && (
                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-slate-100 text-sm">
                  <User size={20} />
                </div>
              )}
            </div>
          )
        })}

        {loading && (
          <div className="text-sm text-slate-400 animate-pulse">
            IA está analisando os dados e preparando a resposta...
          </div>
        )}
      </div>

        {/* INPUT */}
        <div className="p-6 border-t border-slate-800 flex gap-3">
          <input
            className="
              flex-1 bg-slate-950 border border-slate-700 rounded-lg 
              px-5 py-3 text-base text-slate-100 outline-none 
              focus:border-indigo-500
            "
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Digite sua pergunta sobre os cadastros"
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
          />

          <button
            onClick={() => sendMessage()}
            className="
              px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 
              text-white text-base font-semibold shadow-md
              disabled:opacity-60
            "
            disabled={loading}
          >
            Enviar
          </button>
        </div>
      </aside>
    </div>
  )
}
