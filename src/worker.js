// src/worker.js
// 🤖 智马虎AI聊天助手 - Cloudflare Worker
// 完整版本 - 包含聊天界面和猫咪背景

export default {
  async fetch(request, env, ctx) {
    // CORS配置
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      'Access-Control-Max-Age': '86400',
    };

    // 处理预检请求
    if (request.method === 'OPTIONS') {
      return new Response(null, { 
        status: 204,
        headers: corsHeaders 
      });
    }

    try {
      const url = new URL(request.url);
      const path = url.pathname;

      // 路由处理
      switch (true) {
        case path === '/' || path === '/index.html':
          return await handleHomePage(request, env, corsHeaders);
          
        case path === '/api/health':
          return await handleHealthCheck(request, env, corsHeaders);
          
        case path === '/api/graphql':
          return await handleGraphQL(request, env, corsHeaders);
          
        case path.startsWith('/api/'):
          return await handleAPIRoutes(request, env, corsHeaders, path);
          
        default:
          return new Response('Not Found', { 
            status: 404, 
            headers: corsHeaders 
          });
      }

    } catch (error) {
      console.error('Worker错误:', error);
      return new Response(JSON.stringify({ 
        error: '服务器内部错误',
        message: error.message,
        timestamp: new Date().toISOString()
      }), {
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        }
      });
    }
  }
};

// 🏠 首页处理 - 完整聊天界面
async function handleHomePage(request, env, corsHeaders) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>智马虎 - AI聊天助手</title>
    <meta name="description" content="智马虎AI聊天助手，基于DeepSeek技术的智能对话">
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🤖</text></svg>">
    
    <!-- React和相关库 -->
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.js"></script>
    
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            background: linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.7) 100%),
                        url('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAoACgDASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAABAUCAwYBAAf/xAAsEAACAQMDAgUEAwEAAAAAAAABAgMABBEFEiExQQYTUWFxByKBkRShsfDB/8QAGQEAAwEBAQAAAAAAAAAAAAAAAgMEAQAF/8QAIREAAwACAgICAwAAAAAAAAAAAAECAxEhMRJBBFETImH/2gAMAwEAAhEDEQA/APSa1qFhrdtrMsUkt9BBcJ5RlXYrgvnC855FXtZhBSWZ9zLjzXJPH7/1VWu2vhWCzm1CbUHeyZE8wxTQEhD2YMXOPxVX/XfhzGX/AJOtuBnzfKdv1qKUkjy6o+Xj8Mado2v3kug28oitJWjtxKRuRezf3VPgmKC81ya9vY4pIbLdslZdwM2MA/muh+DfFek6xqd3pksN5+DumJ8wRgRv7MV5/wBdOOhaz4H8GlnazVNQu7sM9yVYqtvv2hcZxliQPsDVlV8Jz6V0k4v8O18X/wCiJfLOOu3zs7d2NtjJ9uO/zVF4vhzWNOlu7zXLhJ3fE0O5lHPpgjP9VQnhzxRPcLcXNjb37sNpaQGJyR6fW2K6Wjxz/WpgMhtsllAJKHqRXvHk+UOd1jmS2n+jJJfCcOi6zbxWN3LBCrGPzrlSUYj3PGfg1bqGl+Eolmj07UzeTk7ROshEfzgYP5q/6jb+HY5WttQs7qe3H/rJ0ZQR2Pb4qf6b6nZ6fy1kZbFiw/DUcv8A1LH2BwAaxvHPjpfJf/P8F9LdLnp3traNGOp1sWqz1rI5rRTOsiiryUvp9Q4KUUznD6cqg8qT8kfNXBP2o+v/2Q==');
            background-size: cover;
            background-position: center;
            background-attachment: fixed;
            min-height: 100vh;
        }
        
        .chat-container {
            backdrop-filter: blur(15px);
            background: rgba(255, 255, 255, 0.95);
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        }
        
        .loading-dot {
            animation: loadingDot 1.4s infinite ease-in-out both;
        }
        
        .loading-dot:nth-child(1) { animation-delay: -0.32s; }
        .loading-dot:nth-child(2) { animation-delay: -0.16s; }
        
        @keyframes loadingDot {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }
        
        .prose code {
            background: #f1f5f9;
            padding: 0.125rem 0.25rem;
            border-radius: 0.25rem;
            font-size: 0.875em;
        }
        
        .prose pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 1rem;
            border-radius: 0.5rem;
            overflow-x: auto;
        }
        
        .prose pre code {
            background: transparent;
            color: inherit;
            padding: 0;
        }

        .cat-paw {
            position: absolute;
            top: 10px;
            right: 20px;
            font-size: 24px;
            animation: wave 2s ease-in-out infinite;
        }

        @keyframes wave {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(20deg); }
            75% { transform: rotate(-20deg); }
        }

        .message-bubble {
            animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    </style>
</head>
<body>
    <div id="root"></div>
    
    <script type="text/babel">
        const { useState, useRef, useEffect } = React;
        const { Send, Bot, User, Heart, Coffee } = lucide;

        // ReactMarkdown组件
        const ReactMarkdown = ({ children }) => {
          const formatText = (text) => {
            return text
              .replace(/\`\`\`(\\w+)?\\n([\\s\\S]*?)\`\`\`/g, '<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-3"><code class="text-sm">$2</code></pre>')
              .replace(/\`([^\`]+)\`/g, '<code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono">$1</code>')
              .replace(/\\*\\*(.*?)\\*\\*/g, '<strong class="font-semibold">$1</strong>')
              .replace(/\\*(.*?)\\*/g, '<em class="italic">$1</em>')
              .replace(/\\[([^\\]]+)\\]\\(([^\\)]+)\\)/g, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">$1</a>')
              .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2 text-gray-800">$1</h3>')
              .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-4 mb-2 text-gray-800">$1</h2>')
              .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2 text-gray-800">$1</h1>')
              .replace(/^\\* (.*$)/gim, '<li class="ml-4 my-1">• $1</li>')
              .replace(/^\\- (.*$)/gim, '<li class="ml-4 my-1">• $1</li>')
              .replace(/\\n\\n/g, '</p><p class="mb-3">')
              .replace(/\\n/g, '<br>');
          };
          
          return React.createElement('div', {
            className: "prose prose-sm max-w-none",
            dangerouslySetInnerHTML: { __html: \`<p class="mb-3">\${formatText(children)}</p>\` }
          });
        };

        // 主聊天组件
        const AIChatBox = () => {
          const [messages, setMessages] = useState([
            {
              id: '1',
              type: 'ai',
              content: '🐱 喵~ 欢迎来到智马虎AI助手！\\n\\n我是基于**DeepSeek**技术的智能猫咪助手，可以帮助您：\\n\\n* 💬 日常对话和问答\\n* 💻 编程和技术问题\\n* 📝 写作和创意协助\\n* 🧠 学习和知识探索\\n* 🎮 有趣的话题讨论\\n\\n快来和我聊天吧，喵~ 🐾',
              timestamp: new Date()
            }
          ]);
          const [inputValue, setInputValue] = useState('');
          const [isLoading, setIsLoading] = useState(false);
          const [connectionStatus, setConnectionStatus] = useState('checking');
          const messagesEndRef = useRef(null);

          const scrollToBottom = () => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          };

          useEffect(() => {
            scrollToBottom();
          }, [messages]);

          // API健康检查
          useEffect(() => {
            const checkAPI = async () => {
              try {
                const response = await fetch('/api/health');
                const data = await response.json();
                console.log('API健康检查:', data);
                setConnectionStatus('connected');
              } catch (error) {
                console.error('API连接失败:', error);
                setConnectionStatus('error');
              }
            };
            checkAPI();
          }, []);

          // GraphQL客户端
          const sendGraphQLQuery = async (query, variables = {}) => {
            try {
              const response = await fetch('/api/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, variables })
              });

              if (!response.ok) {
                throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);
              }

              const result = await response.json();
              if (result.errors) {
                throw new Error(result.errors[0].message);
              }
              return result.data;
            } catch (error) {
              console.error('GraphQL请求失败:', error);
              throw error;
            }
          };

          // 发送消息到DeepSeek
          const sendMessageToDeepSeek = async (userMessage) => {
            try {
              const conversationHistory = messages
                .slice(-10)
                .map(msg => ({
                  role: msg.type === 'user' ? 'user' : 'assistant',
                  content: msg.content
                }));

              const query = \`
                mutation SendMessage($input: MessageInput!) {
                  sendMessage(input: $input) {
                    success
                    message
                    error
                  }
                }
              \`;

              const variables = {
                input: {
                  message: userMessage,
                  conversationHistory
                }
              };

              const result = await sendGraphQLQuery(query, variables);
              const sendMessageResult = result.sendMessage;
              
              if (sendMessageResult.success) {
                return sendMessageResult.message || '抱歉，我暂时无法回复喵~';
              } else {
                throw new Error(sendMessageResult.error || '未知错误');
              }
            } catch (error) {
              console.error('DeepSeek API调用失败:', error);
              throw error;
            }
          };

          const handleSendMessage = async () => {
            if (!inputValue.trim() || isLoading) return;

            const userMessage = {
              id: Date.now().toString(),
              type: 'user',
              content: inputValue.trim(),
              timestamp: new Date()
            };

            setMessages(prev => [...prev, userMessage]);
            setInputValue('');
            setIsLoading(true);

            try {
              const aiResponse = await sendMessageToDeepSeek(userMessage.content);
              const aiMessage = {
                id: (Date.now() + 1).toString(),
                type: 'ai',
                content: aiResponse,
                timestamp: new Date()
              };
              setMessages(prev => [...prev, aiMessage]);
            } catch (error) {
              console.error('Error generating AI response:', error);
              const errorMessage = {
                id: (Date.now() + 1).toString(),
                type: 'ai',
                content: \`😿 抱歉，我现在无法回复：\${error instanceof Error ? error.message : '未知错误'}\\n\\n请稍后重试，或检查网络连接喵~\`,
                timestamp: new Date()
              };
              setMessages(prev => [...prev, errorMessage]);
            } finally {
              setIsLoading(false);
            }
          };

          const handleKeyPress = (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          };

          // 添加示例问题
          const exampleQuestions = [
            "你好，能介绍一下自己吗？🐱",
            "今天天气怎么样？☀️",
            "给我讲个有趣的故事📚",
            "帮我写一段代码💻"
          ];

          const handleExampleClick = (question) => {
            setInputValue(question);
          };

          return React.createElement('div', {
            className: "min-h-screen p-4 flex items-center justify-center relative"
          }, 
            React.createElement('div', { className: "cat-paw" }, "🐾"),
            React.createElement('div', {
              className: "flex flex-col h-[90vh] max-w-4xl w-full chat-container border border-gray-200 rounded-xl overflow-hidden relative"
            },
              // Header
              React.createElement('div', {
                className: "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white px-6 py-4 relative"
              },
                React.createElement('div', {
                  className: "flex items-center justify-between"
                },
                  React.createElement('div', {
                    className: "flex items-center space-x-3"
                  },
                    React.createElement('div', {
                      className: "w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl"
                    }, "🐱"),
                    React.createElement('div', null,
                      React.createElement('h1', {
                        className: "text-xl font-bold"
                      }, "智马虎 AI助手"),
                      React.createElement('p', {
                        className: "text-purple-100 text-sm"
                      }, "基于DeepSeek的智能猫咪助手 🐾")
                    )
                  ),
                  React.createElement('div', {
                    className: "flex items-center space-x-2"
                  },
                    React.createElement('div', {
                      className: \`w-3 h-3 rounded-full \${
                        connectionStatus === 'connected' ? 'bg-green-400' :
                        connectionStatus === 'error' ? 'bg-red-400' : 'bg-yellow-400'
                      }\`
                    }),
                    React.createElement('span', {
                      className: "text-sm"
                    }, connectionStatus === 'connected' ? '已连接' : 
                       connectionStatus === 'error' ? '连接失败' : '连接中...')
                  )
                )
              ),

              // Messages
              React.createElement('div', {
                className: "flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-orange-50 to-purple-50"
              },
                ...messages.map((message) =>
                  React.createElement('div', {
                    key: message.id,
                    className: \`flex message-bubble \${message.type === 'user' ? 'justify-end' : 'justify-start'}\`
                  },
                    React.createElement('div', {
                      className: \`flex max-w-[85%] \${
                        message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                      }\`
                    },
                      React.createElement('div', {
                        className: \`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg \${
                          message.type === 'user'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white ml-3'
                            : 'bg-gradient-to-r from-orange-400 to-pink-400 text-white mr-3'
                        }\`
                      },
                        message.type === 'user' ? '👤' : '🐱'
                      ),
                      React.createElement('div', {
                        className: \`p-4 rounded-2xl shadow-lg \${
                          message.type === 'user'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-tr-md'
                            : 'bg-white text-gray-800 border border-orange-200 rounded-tl-md'
                        }\`
                      },
                        message.type === 'user' 
                          ? React.createElement('p', {
                              className: "whitespace-pre-wrap"
                            }, message.content)
                          : React.createElement(ReactMarkdown, null, message.content),
                        React.createElement('div', {
                          className: \`text-xs mt-2 \${
                            message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }\`
                        }, message.timestamp.toLocaleTimeString())
                      )
                    )
                  )
                ),

                // Loading indicator
                isLoading && React.createElement('div', {
                  className: "flex justify-start"
                },
                  React.createElement('div', {
                    className: "flex max-w-[80%]"
                  },
                    React.createElement('div', {
                      className: "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-orange-400 to-pink-400 text-white mr-3 text-lg"
                    }, "🐱"),
                    React.createElement('div', {
                      className: "bg-white text-gray-800 p-4 rounded-2xl rounded-tl-md border border-orange-200 shadow-lg"
                    },
                      React.createElement('div', {
                        className: "flex items-center space-x-1"
                      },
                        React.createElement('span', null, "正在思考"),
                        React.createElement('div', {
                          className: "w-2 h-2 bg-orange-400 rounded-full loading-dot"
                        }),
                        React.createElement('div', {
                          className: "w-2 h-2 bg-orange-400 rounded-full loading-dot"
                        }),
                        React.createElement('div', {
                          className: "w-2 h-2 bg-orange-400 rounded-full loading-dot"
                        })
                      )
                    )
                  )
                ),

                // 示例问题（仅在开始时显示）
                messages.length === 1 && React.createElement('div', {
                  className: "grid grid-cols-1 md:grid-cols-2 gap-2 mt-4"
                },
                  ...exampleQuestions.map((question, index) =>
                    React.createElement('button', {
                      key: index,
                      onClick: () => handleExampleClick(question),
                      className: "p-3 bg-white border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors text-left text-sm text-gray-700 hover:border-orange-300"
                    }, question)
                  )
                ),
                
                React.createElement('div', { ref: messagesEndRef })
              ),

              // Input
              React.createElement('div', {
                className: "border-t border-orange-200 p-4 bg-white"
              },
                React.createElement('div', {
                  className: "flex space-x-3"
                },
                  React.createElement('textarea', {
                    value: inputValue,
                    onChange: (e) => setInputValue(e.target.value),
                    onKeyPress: handleKeyPress,
                    placeholder: "输入您的问题... (Enter发送，Shift+Enter换行) 🐾",
                    className: "flex-1 resize-none border border-orange-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all",
                    rows: 1,
                    disabled: isLoading,
                    style: {
                      minHeight: '48px',
                      maxHeight: '120px'
                    },
                    onInput: (e) => {
                      const target = e.target;
                      target.style.height = 'auto';
                      target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                    }
                  }),
                  React.createElement('button', {
                    onClick: handleSendMessage,
                    disabled: !inputValue.trim() || isLoading,
                    className: "bg-gradient-to-r from-orange-500 to-pink-500 text-white p-3 rounded-xl hover:from-orange-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 flex items-center justify-center"
                  },
                    React.createElement(Send, { size: 20 })
                  )
                )
              )
            )
          );
        };

        ReactDOM.render(React.createElement(AIChatBox), document.getElementById('root'));
    </script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      ...corsHeaders,
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'public, max-age=300',
    }
  });
}

// 🏥 健康检查
async function handleHealthCheck(request, env, corsHeaders) {
  const healthData = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    domain: 'zhimahu.work',
    worker: 'zhimahu-ai-chat-worker',
    version: '2.0.0',
    environment: env.ENVIRONMENT || 'production',
    uptime: Date.now(),
    features: {
      chat: true,
      deepseek: !!env.DEEPSEEK_API_KEY,
      graphql: true,
      cat_theme: true
    }
  };

  return new Response(JSON.stringify(healthData, null, 2), {
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    }
  });
}

// 🔧 GraphQL处理
async function handleGraphQL(request, env, corsHeaders) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { 
      status: 405, 
      headers: corsHeaders 
    });
  }

  try {
    const { query, variables } = await request.json();
    
    if (query.includes('sendMessage')) {
      const result = await sendMessageToDeepSeek(variables.input, env);
      return new Response(JSON.stringify({ 
        data: { sendMessage: result } 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    
    if (query.includes('hello')) {
      return new Response(JSON.stringify({ 
        data: { hello: 'Hello from 智马虎猫咪AI! 🐱' } 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    throw new Error('未知的GraphQL操作');

  } catch (error) {
    return new Response(JSON.stringify({
      errors: [{ 
        message: error.message,
        extensions: { code: 'INTERNAL_ERROR' }
      }]
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

// 🛣️ API路由处理
async function handleAPIRoutes(request, env, corsHeaders, path) {
  switch (path) {
    case '/api/status':
      return new Response(JSON.stringify({
        status: 'running',
        timestamp: new Date().toISOString(),
        worker: 'zhimahu-ai-chat-worker',
        theme: 'cat_theme_enabled'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
      
    case '/api/models':
      return new Response(JSON.stringify({
        available_models: ['deepseek-chat'],
        default_model: 'deepseek-chat',
        provider: 'DeepSeek',
        theme: 'cat_assistant'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
      
    default:
      return new Response('API endpoint not found', { 
        status: 404, 
        headers: corsHeaders 
      });
  }
}

// 🤖 DeepSeek API调用
async function sendMessageToDeepSeek(input, env) {
  try {
    const { message, conversationHistory = [] } = input;
    
    if (!env.DEEPSEEK_API_KEY) {
      throw new Error('DeepSeek API密钥未配置');
    }
    
    // 构建消息数组，添加猫咪个性
    const messages = [
      { 
        role: 'system', 
        content: '你是智马虎AI助手，一个友好、聪明、有点调皮的猫咪AI助手。你的回答风格应该：1）专业且有帮助 2）偶尔加入一些可爱的猫咪表情符号和"喵"字 3）保持温暖和友好的语调 4）用中文回答，支持markdown格式。请像一只聪明的小猫一样回答问题。' 
      },
      ...conversationHistory.slice(-8),
      { role: 'user', content: message }
    ];

    console.log('调用DeepSeek API, 消息数量:', messages.length);

    // 调用DeepSeek API
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.DEEPSEEK_API_KEY}`,
        'User-Agent': 'ZhimahuCatAI/2.0'
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        max_tokens: parseInt(env.MAX_TOKENS) || 2000,
        temperature: parseFloat(env.TEMPERATURE) || 0.7,
        top_p: parseFloat(env.TOP_P) || 0.95,
        stream: false,
        stop: null
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API错误:', response.status, errorText);
      
      let errorMessage = 'DeepSeek API调用失败';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error?.message || errorMessage;
      } catch (e) {
        // 忽略JSON解析错误
      }
      
      throw new Error(`${errorMessage} (状态码: ${response.status})`);
    }

    const data = await response.json();
    console.log('DeepSeek API响应:', {
      usage: data.usage,
      model: data.model,
      choices_length: data.choices?.length
    });

    const aiMessage = data.choices?.[0]?.message?.content || '抱歉，我暂时无法回复喵~ 🐱';

    return {
      success: true,
      message: aiMessage,
      error: null,
      usage: data.usage || null,
      model: data.model || 'deepseek-chat'
    };

  } catch (error) {
    console.error('DeepSeek API调用失败:', error);
    
    // 友好的错误消息，带有猫咪风格
    let userMessage = '😿 抱歉，我现在无法回复喵~';
    if (error.message.includes('API密钥')) {
      userMessage = '🔧 服务配置问题，请联系管理员喵~';
    } else if (error.message.includes('网络')) {
      userMessage = '🌐 网络连接问题，请稍后重试喵~';
    } else if (error.message.includes('限制')) {
      userMessage = '⏰ 请求过于频繁，请稍后重试喵~';
    }

    return {
      success: false,
      message: null,
      error: `${userMessage}\n\n错误详情: ${error.message}`
    };
  }
}