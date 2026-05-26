import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Terminal } from 'lucide-react';

// Safe helper to generate slug IDs from markdown headings
const slugify = (children) => {
  if (!children) return '';
  const text = React.Children.toArray(children)
    .map(child => {
      if (typeof child === 'string') return child;
      if (typeof child === 'number') return String(child);
      if (child.props && child.props.children) return slugify(child.props.children);
      return '';
    })
    .join('');
    
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-');    // Replace spaces with hyphens
};

// Premium Clipboard CodeBlock Component
const CodeBlock = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'code';
  const codeText = String(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code: ', err);
    }
  };

  return (
    <div className="code-block-container" style={{ margin: '1.5rem 0' }}>
      <div className="code-block-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Terminal size={12} style={{ color: 'var(--accent-cyan)' }} />
          <span>{language}</span>
        </div>
        <button onClick={handleCopy} className="copy-btn">
          {copied ? (
            <>
              <Check size={11} style={{ color: '#10b981' }} />
              <span style={{ color: '#10b981' }}>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre style={{ margin: 0, border: 'none', borderRadius: '0 0 12px 12px' }}>
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
};

export default function DocViewer({ doc }) {
  if (!doc) {
    return (
      <div className="doc-viewer search-empty animate-fade-in">
        <h2>Document Not Found</h2>
        <p>The requested page could not be located in our registry.</p>
      </div>
    );
  }

  // Custom component renderers for react-markdown
  const markdownComponents = {
    // Prevent double nesting of <pre> around our custom <pre> in CodeBlock
    pre: ({ children }) => <>{children}</>,
    
    code: ({ className, children, ...props }) => {
      const isBlock = className?.includes('language-') || String(children).includes('\n');
      if (isBlock) {
        return <CodeBlock className={className}>{children}</CodeBlock>;
      }
      return <code className={className} {...props}>{children}</code>;
    },

    // Heading overrides to attach dynamic IDs for Table of Contents anchors
    h2: ({ children }) => {
      const id = slugify(children);
      return (
        <h2 id={id} className="scroll-mt">
          {children}
          <a href={`#${id}`} className="header-anchor" aria-hidden="true">#</a>
        </h2>
      );
    },

    h3: ({ children }) => {
      const id = slugify(children);
      return (
        <h3 id={id} className="scroll-mt">
          {children}
          <a href={`#${id}`} className="header-anchor" aria-hidden="true">#</a>
        </h3>
      );
    },

    // Highlight custom admonitions/alerts
    blockquote: ({ children }) => {
      // Find alert types in children
      let alertClass = '';
      try {
        const pElement = children[1] || children[0]; // Accommodate react-markdown spacing
        if (pElement && pElement.props && pElement.props.children) {
          const text = String(pElement.props.children);
          if (text.includes('[!NOTE]')) alertClass = 'alert-note';
          else if (text.includes('[!WARNING]')) alertClass = 'alert-warning';
          else if (text.includes('[!TIP]')) alertClass = 'alert-tip';
        }
      } catch (err) {}

      return (
        <blockquote className={alertClass}>
          {children}
        </blockquote>
      );
    }
  };

  return (
    <article className="doc-viewer animate-fade-in">
      <div className="markdown-body">
        <ReactMarkdown components={markdownComponents}>
          {doc.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
