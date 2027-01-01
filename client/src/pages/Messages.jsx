
import { useEffect, useRef, useState } from 'react'
import {
  MessageSquare,
  Send,
  Package,
  RefreshCw,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function Messages() {
  const { user } = useAuth()

  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const messagesEndRef = useRef(null)

  const currentUserId = user?._id

  const fetchConversations = async () => {
    try {
      const response = await api.get('/conversations')
      const fetchedConversations = response.data.conversations || []

      setConversations(fetchedConversations)

      setSelectedConversation((current) => {
        if (current) {
          const updated = fetchedConversations.find(
            (conversation) => conversation._id === current._id
          )

          return updated || null
        }

        return fetchedConversations[0] || null
      })

      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load your conversations.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (!selectedConversation?._id) {
      setMessages([])
      return
    }

    const fetchMessages = async () => {
      try {
        setMessagesLoading(true)

        const response = await api.get(
          `/conversations/${selectedConversation._id}/messages`
        )

        setMessages(response.data.messages || [])

        await api.put(
          `/conversations/${selectedConversation._id}/read`
        )
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load messages.'
        )
      } finally {
        setMessagesLoading(false)
      }
    }

    fetchMessages()
  }, [selectedConversation?._id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages])

  const getOtherParticipant = (conversation) => {
    return conversation.participants?.find(
      (participant) => participant._id !== currentUserId
    )
  }

  const formatTime = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!newMessage.trim() || !selectedConversation || sending) {
      return
    }

    try {
      setSending(true)

      const response = await api.post(
        `/conversations/${selectedConversation._id}/messages`,
        {
          text: newMessage.trim(),
        }
      )

      setMessages((currentMessages) => [
        ...currentMessages,
        response.data.sentMessage,
      ])

      setNewMessage('')

      await fetchConversations()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to send your message.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
          Messages
        </h1>

        <p className="text-sm text-slate-500 mt-2">
          Communicate with other students about their products.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm flex items-center justify-between gap-3">
          <span>{error}</span>

          <button
            onClick={() => {
              setError('')
              fetchConversations()
            }}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Messages Interface */}
      <div className="bg-white border border-indigo-100 rounded-2xl shadow-sm overflow-hidden min-h-[600px] flex flex-col md:flex-row">

        {/* Conversation List */}
        <aside className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-indigo-100 flex flex-col">

          <div className="p-5 border-b border-indigo-100">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#172554]">
                Conversations
              </h2>

              <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
                {conversations.length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <RefreshCw size={22} className="animate-spin text-indigo-600" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={35} className="mx-auto text-indigo-300" />

              <h3 className="font-semibold text-[#172554] mt-4">
                No conversations yet
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                When you contact a seller, your conversations will appear here.
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto max-h-[350px] md:max-h-[540px]">
              {conversations.map((conversation) => {
                const otherParticipant = getOtherParticipant(conversation)
                const isActive =
                  selectedConversation?._id === conversation._id

                return (
                  <button
                    key={conversation._id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`w-full text-left p-4 flex items-start gap-3 border-b border-slate-100 transition ${
                      isActive
                        ? 'bg-indigo-50 border-l-4 border-l-indigo-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-11 h-11 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold overflow-hidden">
                      {otherParticipant?.profilePicture ? (
                        <img
                          src={otherParticipant.profilePicture}
                          alt={otherParticipant.fullName || 'Profile'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        otherParticipant?.fullName?.charAt(0)?.toUpperCase() || 'U'
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-[#172554] truncate">
                          {otherParticipant?.fullName || 'CampusConnect User'}
                        </p>

                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatTime(conversation.lastMessage?.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-1 truncate">
                        {conversation.lastMessage?.text || 'Start a conversation'}
                      </p>

                      <p className="text-xs text-indigo-600 mt-2 truncate">
                        {conversation.product?.title || 'Product conversation'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </aside>

        {/* Selected Conversation */}
        <section className="flex-1 min-w-0 flex flex-col min-h-[500px]">

          {!selectedConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center">
                <MessageSquare size={38} />
              </div>

              <h2 className="text-lg font-bold text-[#172554] mt-5">
                Your messages
              </h2>

              <p className="text-sm text-slate-500 mt-2 max-w-sm">
                Select a conversation to view messages and communicate with another student.
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <div className="p-4 sm:p-5 border-b border-indigo-100 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0 overflow-hidden">
                  {getOtherParticipant(selectedConversation)?.profilePicture ? (
                    <img
                      src={getOtherParticipant(selectedConversation).profilePicture}
                      alt={getOtherParticipant(selectedConversation)?.fullName || 'Profile'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getOtherParticipant(selectedConversation)?.fullName?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-[#172554] truncate">
                    {getOtherParticipant(selectedConversation)?.fullName || 'CampusConnect User'}
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    CampusConnect conversation
                  </p>
                </div>
              </div>

              {/* Product Information */}
              {selectedConversation.product && (
                <div className="px-4 sm:px-5 py-3 bg-indigo-50/70 border-b border-indigo-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center overflow-hidden shrink-0">
                    {selectedConversation.product.images?.length > 0 ? (
                      <img
                        src={selectedConversation.product.images[0].url}
                        alt={selectedConversation.product.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package size={20} className="text-indigo-500" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500">
                      Discussing product
                    </p>

                    <p className="text-sm font-semibold text-[#172554] truncate">
                      {selectedConversation.product.title}
                    </p>
                  </div>

                  <p className="ml-auto text-sm font-bold text-indigo-700 shrink-0">
                    KSh {Number(selectedConversation.product.price).toLocaleString('en-KE')}
                  </p>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 p-4 sm:p-6 overflow-y-auto bg-[#FAFAFF] min-h-[350px] max-h-[480px]">

                {messagesLoading ? (
                  <div className="flex justify-center py-12">
                    <RefreshCw size={22} className="animate-spin text-indigo-600" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <MessageSquare size={32} className="text-indigo-300" />

                    <p className="font-semibold text-[#172554] mt-3">
                      No messages yet
                    </p>

                    <p className="text-sm text-slate-500 mt-1">
                      Send a message to start the conversation.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => {
                      const isMine =
                        message.sender?._id === currentUserId ||
                        message.sender === currentUserId

                      const otherParticipant = getOtherParticipant(selectedConversation)

                      return (
                        <div
                          key={message._id}
                          className={`flex items-end gap-2 ${
                            isMine ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          {!isMine && (
                            <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs overflow-hidden">
                              {otherParticipant?.profilePicture ? (
                                <img
                                  src={otherParticipant.profilePicture}
                                  alt={otherParticipant.fullName || 'Profile'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                otherParticipant?.fullName?.charAt(0)?.toUpperCase() || 'U'
                              )}
                            </div>
                          )}

                          <div
                            className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl ${
                              isMine
                                ? 'bg-indigo-600 text-white rounded-br-sm'
                                : 'bg-white border border-slate-200 text-[#172554] rounded-bl-sm'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {message.text}
                            </p>

                            <p
                              className={`text-[10px] mt-2 text-right ${
                                isMine ? 'text-indigo-200' : 'text-slate-400'
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      )
                    })}

                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-indigo-100 bg-white"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value)
                      setError('')
                    }}
                    placeholder="Write a message..."
                    disabled={sending || messagesLoading}
                    className="flex-1 min-w-0 border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#172554] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-slate-50"
                  />

                  <button
                    type="submit"
                    disabled={!newMessage.trim() || sending || messagesLoading}
                    className="w-12 h-12 shrink-0 flex items-center justify-center bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Send message"
                  >
                    <Send size={19} />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default Messages
