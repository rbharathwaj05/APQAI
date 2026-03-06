const ChatMessage = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <div className={`flex gap-4 animate-slide-up ${isUser ? 'justify-end' : 'justify-start'}`}>
            {/* AI Avatar */}
            {!isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-nexus-500 to-nexus-700 flex items-center justify-center shadow-md shadow-nexus-500/20 mt-1">
                    <span className="text-white text-xs font-bold">AI</span>
                </div>
            )}

            {/* Message Bubble */}
            <div
                className={`max-w-[75%] rounded-2xl px-5 py-3 ${isUser
                        ? 'bg-gradient-to-br from-nexus-600 to-nexus-700 text-white shadow-lg shadow-nexus-500/20'
                        : 'glass-light text-dark-100'
                    }`}
            >
                <div className={isUser ? '' : 'ai-content'}>
                    {isUser ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    ) : (
                        <div
                            className="text-sm leading-relaxed"
                            dangerouslySetInnerHTML={{
                                __html: formatAIContent(message.content)
                            }}
                        />
                    )}
                </div>
                <p className={`text-[10px] mt-2 ${isUser ? 'text-nexus-200/60' : 'text-dark-500'}`}>
                    {message.createdAt
                        ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'now'}
                </p>
            </div>

            {/* User Avatar */}
            {isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md mt-1">
                    <span className="text-white text-xs font-bold">U</span>
                </div>
            )}
        </div>
    );
};

// Simple markdown-like formatting for AI responses
function formatAIContent(text) {
    if (!text) return '';

    return text
        // Code blocks
        .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
        // Inline code
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Bold
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Italic
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Headers
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        // Unordered lists
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        // Numbered lists
        .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
        // Blockquotes
        .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
        // Links
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        // Line breaks
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br />');
}

export default ChatMessage;
