import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import api from '../../utils/api';

interface SuggestionAction {
  text: string;
  type: 'suggest' | 'redirect' | 'booking';
  query?: string;
  path?: string;
  bookingType?: 'flight' | 'hotel' | 'cab';
  id?: string;
  payload?: any;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  suggestions?: SuggestionAction[];
}

const ChatBot: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m FlyBot, your travel assistant. Ask me to search flights, hotels, cabs, or plan a holiday package!',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Persistent session ID for contextual conversations
  const [sessionId] = useState(() => {
    let id = localStorage.getItem('chatbot_session_id');
    if (!id) {
      id = 'session_' + Math.random().toString(36).slice(2) + '_' + Date.now();
      localStorage.setItem('chatbot_session_id', id);
    }
    return id;
  });

  const quickReplies = [
    'Find flights',
    'Book hotels',
    'Travel packages',
    'Cancel booking',
    'Support'
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: text,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const { data } = await api.post('/ai/chat', { message: text, sessionId });
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.data.message,
        sender: 'bot',
        timestamp: new Date(),
        suggestions: data.data.suggestions,
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I am facing connectivity issues to the travel database. You can try searching manually using the main navigation tabs.",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (action: SuggestionAction) => {
    if (action.type === 'suggest' && action.query) {
      handleSendMessage(action.query);
    } else if (action.type === 'redirect' && action.path) {
      setIsOpen(false);
      navigate(action.path);
    } else if (action.type === 'booking') {
      setIsOpen(false);
      if (action.bookingType === 'flight' && action.payload) {
        navigate(`/booking?type=flight&id=${action.payload.flightId}&class=economy&passengers=1`);
      } else if (action.bookingType === 'hotel' && action.payload) {
        navigate(`/hotel/${action.payload.hotelId}`);
      } else if (action.bookingType === 'cab' && action.payload) {
        navigate(`/cabs`);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const renderMessageText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Bold text formatting (replace **word** with bold element)
      let formattedLine: React.ReactNode = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-extrabold text-teal-950">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }

      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      if (parts.length > 0) {
        formattedLine = parts;
      }

      // Check if it is a bullet point list item
      if (line.trim().startsWith('•')) {
        return (
          <li key={idx} className="list-disc ml-4 my-1 text-xs text-gray-700 leading-relaxed">
            {formattedLine instanceof Array ? (formattedLine as any).slice(1) : line.replace('•', '').trim()}
          </li>
        );
      }

      return (
        <p key={idx} className="text-xs text-gray-700 my-0.5 leading-relaxed">
          {formattedLine}
        </p>
      );
    });
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 z-40 ${
          isOpen ? 'hidden' : 'flex'
        } items-center justify-center`}
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 h-96 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-500 to-blue-500 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="h-6 w-6" />
              <div>
                <h3 className="font-semibold">FlyBot</h3>
                <p className="text-xs opacity-90">Local Travel Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 p-1 rounded-full transition-colors duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[240px] ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    message.sender === 'user' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-teal-600 border border-teal-100'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className={`p-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-teal-500 text-white rounded-tr-none'
                      : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
                  }`}>
                    {message.sender === 'user' ? (
                      <p className="text-xs leading-relaxed">{message.text}</p>
                    ) : (
                      <div className="space-y-1">
                        {renderMessageText(message.text)}
                      </div>
                    )}

                    {/* Suggestions Actions */}
                    {message.sender === 'bot' && message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-gray-200/60 flex flex-col gap-1.5">
                        {message.suggestions.map((suggestion, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="w-full text-left text-[10px] bg-white hover:bg-teal-50/50 text-teal-700 hover:text-teal-800 border border-gray-200 hover:border-teal-200 px-2.5 py-1.5 rounded-xl font-bold transition-all flex items-center justify-between shadow-sm"
                          >
                            <span>{suggestion.text}</span>
                            <span className="text-[9px] opacity-60">➔</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                    <Bot className="h-3.5 w-3.5 text-teal-600" />
                  </div>
                  <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-2xl rounded-tl-none">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Replies */}
          <div className="px-4 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSendMessage(reply)}
                  className="text-[10px] bg-gray-50 border border-gray-100 hover:bg-gray-100 text-gray-600 hover:text-gray-700 px-2.5 py-1 rounded-full transition-colors font-medium"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-gray-100">
            <div className="flex space-x-1.5">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Search flights, hotels..."
                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-full focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent text-xs placeholder:text-gray-400"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="w-8 h-8 bg-teal-500 text-white rounded-full flex items-center justify-center hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-3 w-3" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBot;
