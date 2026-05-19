import React, { useState, useRef, useEffect } from 'react'
import { Send, Image, Bot, User, X, Loader, Sparkles, Upload, AlertCircle } from 'lucide-react'
import { getMockBotResponse, BOT_GREETINGS, IMAGE_ANALYSIS_STEPS, IMAGE_ANALYSIS_RESULT } from '../utils/mockResponses'
import { useApp } from '../context/AppContext'

function renderMessage(text) {
  const lines = text.split('\n')
  return lines.map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <p key={i} className="font-bold text-slate-800 mt-2 mb-0.5">{line.slice(2, -2)}</p>
    }
    if (line.startsWith('• ')) {
      return <li key={i} className="ml-4 list-disc text-sm">{parseBold(line.slice(2))}</li>
    }
    if (line.startsWith('📋') || line.startsWith('⚠️') || line.startsWith('✅') || line.startsWith('🔍') || line.startsWith('🗑️') || line.startsWith('🍎') || line.startsWith('🩺') || line.startsWith('🚨')) {
      return <p key={i} className="text-sm mt-1 leading-relaxed">{parseBold(line)}</p>
    }
    if (line.trim() === '') return <div key={i} className="h-1" />
    return <p key={i} className="text-sm leading-relaxed">{parseBold(line)}</p>
  })
}

function parseBold(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  return parts.map((p, i) => i % 2 === 1 ? <strong key={i}>{p}</strong> : p)
}

const SUGGESTIONS = [
  'What are the side effects of Metformin?',
  'I missed my morning dose. What should I do?',
  'Can I take Ibuprofen with blood pressure medication?',
  'How should I store insulin?',
  'What is a normal blood sugar level?',
]

export default function MediBot() {
  const { profile } = useApp()
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'bot',
      text: BOT_GREETINGS[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisStep, setAnalysisStep] = useState(0)
  const [chatHistory, setChatHistory] = useState([{ id: 1, preview: 'New conversation', active: true }])
  const bottomRef = useRef(null)
  const fileRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const addMessage = (role, text, extra = {}) => {
    const msg = {
      id: Date.now(),
      role,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...extra,
    }
    setMessages(prev => [...prev, msg])
    return msg
  }

  const sendMessage = async (text = input.trim()) => {
    if (!text) return
    setInput('')
    addMessage('user', text)
    setTyping(true)
    const delay = 800 + Math.random() * 700
    await new Promise(r => setTimeout(r, delay))
    setTyping(false)
    addMessage('bot', getMockBotResponse(text))
    inputRef.current?.focus()
  }

  const handleImageUpload = async (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (e) => {
      addMessage('user', 'Uploaded a prescription image for analysis.', { image: e.target.result })
      setAnalyzing(true)
      setAnalysisStep(0)

      for (let i = 0; i < IMAGE_ANALYSIS_STEPS.length; i++) {
        await new Promise(r => setTimeout(r, 700))
        setAnalysisStep(i)
      }
      setAnalyzing(false)
      addMessage('bot', IMAGE_ANALYSIS_RESULT)
    }
    reader.readAsDataURL(file)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-screen max-h-screen overflow-hidden page-enter">
      {/* Chat history sidebar */}
      <div className="hidden lg:flex flex-col w-56 bg-slate-50 border-r border-slate-100 flex-shrink-0">
        <div className="p-4 border-b border-slate-100">
          <p className="font-semibold text-slate-700 text-sm">Conversations</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {chatHistory.map(h => (
            <div
              key={h.id}
              className={`px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-colors ${h.active ? 'bg-primary-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <p className="font-medium truncate">{h.preview}</p>
              <p className={`text-xs mt-0.5 ${h.active ? 'text-primary-200' : 'text-slate-400'}`}>Today</p>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => {
              setMessages([{ id: Date.now(), role: 'bot', text: BOT_GREETINGS[1], time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
              setChatHistory(prev => [{ id: Date.now(), preview: 'New conversation', active: true }, ...prev.map(h => ({ ...h, active: false }))])
            }}
            className="w-full text-xs text-primary-600 font-medium py-2 px-3 rounded-xl hover:bg-primary-50 transition-colors text-left"
          >
            + New conversation
          </button>
        </div>
      </div>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-white flex-shrink-0">
          <div className="w-9 h-9 bg-teal-500 rounded-xl flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">MediBot</p>
            <p className="text-xs text-emerald-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Health assistant — online
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
              <p className="text-xs text-amber-600">Simulated AI — not medical advice</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${msg.role === 'bot' ? 'bg-teal-500' : 'bg-primary-700'}`}>
                {msg.role === 'bot' ? <Bot className="w-4 h-4" /> : (profile?.name?.[0]?.toUpperCase() || <User className="w-4 h-4" />)}
              </div>
              <div className={`max-w-sm lg:max-w-lg ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                {msg.image && (
                  <div className="mb-2 rounded-2xl overflow-hidden border border-slate-200 max-w-xs">
                    <img src={msg.image} alt="Uploaded" className="w-full h-36 object-cover" />
                  </div>
                )}
                <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
                  {msg.role === 'bot' ? (
                    <div className="space-y-0.5">{renderMessage(msg.text)}</div>
                  ) : (
                    <p className="text-sm">{msg.text}</p>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1 px-1">{msg.time}</p>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {typing && (
            <div className="flex items-end gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="chat-bubble-bot px-4 py-3">
                <div className="flex items-center gap-1">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}

          {/* Analysis animation */}
          {analyzing && (
            <div className="flex items-end gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="chat-bubble-bot">
                <div className="flex items-center gap-2 mb-2">
                  <Loader className="w-3.5 h-3.5 animate-spin text-teal-500" />
                  <span className="text-sm font-medium text-teal-600">Analyzing prescription...</span>
                </div>
                <div className="space-y-1.5">
                  {IMAGE_ANALYSIS_STEPS.map((step, i) => (
                    <div key={i} className={`flex items-center gap-2 text-xs transition-opacity duration-300 ${i <= analysisStep ? 'opacity-100' : 'opacity-30'}`}>
                      {i < analysisStep ? (
                        <div className="w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : i === analysisStep ? (
                        <Loader className="w-3.5 h-3.5 animate-spin text-teal-500 flex-shrink-0" />
                      ) : (
                        <div className="w-3.5 h-3.5 border border-slate-300 rounded-full flex-shrink-0" />
                      )}
                      <span className={i <= analysisStep ? 'text-slate-600' : 'text-slate-300'}>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 2 && !typing && (
          <div className="px-6 pb-3 flex-shrink-0">
            <p className="text-xs text-slate-400 mb-2">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full hover:bg-primary-50 hover:text-primary-700 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input bar */}
        <div className="px-6 pb-5 flex-shrink-0">
          <div className="flex items-end gap-2 bg-white border border-slate-200 rounded-2xl p-2 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => handleImageUpload(e.target.files[0])}
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors flex-shrink-0"
              title="Upload prescription image"
            >
              <Image className="w-4 h-4" />
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about medications, side effects, dosage..."
              className="flex-1 resize-none bg-transparent text-sm text-slate-700 placeholder-slate-400 focus:outline-none max-h-32 py-1.5"
              rows={1}
              style={{ minHeight: 36 }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              className="w-9 h-9 bg-primary-700 hover:bg-primary-800 text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-center text-xs text-slate-300 mt-2">
            MediBot uses simulated responses. Always consult a qualified healthcare professional.
          </p>
        </div>
      </div>
    </div>
  )
}
