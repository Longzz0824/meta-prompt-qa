import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose prose-invert prose-sm max-w-none ${className}`}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          code({node, inline, className, children, ...props}: any) {
            const match = /language-(\w+)/.exec(className || '')
            return !inline ? (
              <div className="rounded-md bg-surfaceHighlight border border-gray-700 my-4 overflow-hidden">
                <div className="bg-gray-800/50 px-4 py-1 text-xs text-gray-400 border-b border-gray-700 flex justify-between">
                   <span>{match ? match[1] : 'code'}</span>
                </div>
                <pre className="p-4 overflow-x-auto text-sm font-mono text-gray-200">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-gray-800 text-pink-400 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                {children}
              </code>
            )
          },
          // Custom styling for ASCII diagrams (often enclosed in blockquotes or code blocks, handling raw pre tags here)
          pre: ({children}) => <>{children}</>, 
          ul: ({children}) => <ul className="list-disc pl-5 space-y-1 text-secondary">{children}</ul>,
          ol: ({children}) => <ol className="list-decimal pl-5 space-y-1 text-secondary">{children}</ol>,
          h1: ({children}) => <h1 className="text-2xl font-bold text-primary mb-4 mt-6 border-b border-gray-800 pb-2">{children}</h1>,
          h2: ({children}) => <h2 className="text-xl font-semibold text-primary mb-3 mt-5">{children}</h2>,
          h3: ({children}) => <h3 className="text-lg font-medium text-primary mb-2 mt-4">{children}</h3>,
          p: ({children}) => <p className="mb-3 leading-relaxed text-gray-300">{children}</p>,
          strong: ({children}) => <strong className="text-white font-semibold">{children}</strong>,
          blockquote: ({children}) => <blockquote className="border-l-4 border-accent pl-4 italic text-gray-400 my-4 bg-gray-800/30 py-2 pr-2 rounded-r">{children}</blockquote>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};