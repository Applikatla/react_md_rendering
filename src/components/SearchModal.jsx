import React, { useState, useEffect, useRef } from 'react';
import { Search, X, CornerDownLeft, ArrowUpDown } from 'lucide-react';
import { searchDocs } from '../utils/docRegistry';

// Safe query highlight helper preventing dangerouslySetInnerHTML usage
const HighlightText = ({ text, highlight }) => {
  if (!highlight) return <span>{text}</span>;
  
  // Escape special regex characters to avoid syntax crashes
  const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  
  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === highlight.toLowerCase() 
          ? <mark key={i}>{part}</mark> 
          : part
      )}
    </span>
  );
};

export default function SearchModal({ isOpen, onClose, onSelectDoc }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  
  const inputRef = useRef(null);
  const resultsContainerRef = useRef(null);

  // Auto-focus the input box when the modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    }
  }, [isOpen]);

  // Execute full-text index matching as user types
  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const searchMatches = searchDocs(query);
    setResults(searchMatches);
    setActiveIndex(0);
  }, [query]);

  // Keyboard navigation logic within search results
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[activeIndex]) {
          handleSelectResult(results[activeIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, activeIndex]);

  // Automatically scroll selected search elements into view inside scroll overflow containers
  useEffect(() => {
    if (resultsContainerRef.current) {
      const activeElement = resultsContainerRef.current.querySelector('.active-item');
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [activeIndex]);

  const handleSelectResult = (result) => {
    // Extract section heading ID if available to scroll automatically
    let sectionId = '';
    const headerSnippet = result.snippets.find(s => s.type === 'header');
    if (headerSnippet) {
      sectionId = headerSnippet.header
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-');
    }
    
    onSelectDoc(result.id, sectionId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrapper">
          <Search size={20} className="search-modal-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search documentation (e.g. 'mining', 'staking')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="search-modal-close" onClick={onClose}>Esc</button>
        </div>

        <div className="search-results" ref={resultsContainerRef}>
          {results.length > 0 ? (
            results.map((result, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={result.id}
                  className={`search-result-item ${isActive ? 'active-item' : ''}`}
                  onClick={() => handleSelectResult(result)}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="search-result-title">
                      <HighlightText text={result.title} highlight={query} />
                    </div>
                    <span className="search-result-category" style={{ margin: 0 }}>
                      {result.category}
                    </span>
                  </div>

                  {result.snippets.map((snippet, sIdx) => (
                    <div key={sIdx} className="search-result-snippet" style={{ marginTop: '0.25rem' }}>
                      {snippet.type === 'header' ? (
                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 500 }}>
                          Section → <HighlightText text={snippet.header} highlight={query} />
                        </span>
                      ) : (
                        <HighlightText text={snippet.text} highlight={query} />
                      )}
                    </div>
                  ))}
                </div>
              );
            })
          ) : query ? (
            <div className="search-empty">
              No results found for "<span style={{ color: '#ffffff' }}>{query}</span>"
            </div>
          ) : (
            <div className="search-empty">
              Type a word to begin scanning all chapters, headers, and paragraphs.
            </div>
          )}
        </div>

        <div className="search-footer">
          <div className="search-shortcuts-guide">
            <span className="shortcut-hint">
              <kbd className="kbd-badge">
                <ArrowUpDown size={10} />
              </kbd>{' '}
              Navigate
            </span>
            <span className="shortcut-hint">
              <kbd className="kbd-badge">
                <CornerDownLeft size={10} style={{ transform: 'scaleX(-1)' }} />
              </kbd>{' '}
              Select
            </span>
          </div>
          <div>Press <kbd className="kbd-badge">Esc</kbd> to dismiss</div>
        </div>
      </div>
    </div>
  );
}
