import React, { useState, useEffect } from 'react';
import { Blocks, Search, Menu, X, BookOpen, Layers } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DocViewer from './components/DocViewer';
import TableOfContents from './components/TableOfContents';
import SearchModal from './components/SearchModal';
import { getDocById } from './utils/docRegistry';

export default function App() {
  const [activeDocId, setActiveDocId] = useState('what-is-blockchain');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Fetch current document data
  const currentDoc = getDocById(activeDocId);

  // Monitor keyboard hotkeys (Cmd+K, Ctrl+K, or / to trigger Search)
  useEffect(() => {
    const handleGlobalShortcuts = (e) => {
      // Toggle search on Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      
      // Trigger search on '/' (unless user is typing in input/textarea)
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, []);

  // Set document title in tab header dynamically
  useEffect(() => {
    if (currentDoc) {
      document.title = `${currentDoc.title} | ChainDocs Blockchain Wiki`;
    }
  }, [currentDoc]);

  // Handles smooth navigation to documents and optional anchor subsections
  const handleSelectDoc = (id, sectionId = '') => {
    setActiveDocId(id);
    
    if (sectionId) {
      // Give React/markdown 150ms to load the new content and mount the target heading ID in DOM
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const headerOffset = 85;
          const elementPosition = element.getBoundingClientRect().top + window.scrollY;
          const offsetPosition = elementPosition - headerOffset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth',
          });
        }
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  return (
    <div className="app-container">
      {/* Sticky Main Header */}
      <header className="main-header">
        <div 
          className="logo-section" 
          onClick={() => handleSelectDoc('what-is-blockchain')}
          title="Go to main page"
        >
          <div className="logo-icon">
            <Blocks size={18} />
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Chain<span style={{ color: 'var(--accent-cyan)' }}>Docs</span>
          </span>
        </div>

        <div className="header-actions">
          {/* Header Search Trigger Button */}
          <button className="search-trigger" onClick={() => setSearchOpen(true)}>
            <div className="search-trigger-left">
              <Search size={14} />
              <span>Search docs...</span>
            </div>
            <kbd className="search-shortcut">Ctrl K</kbd>
          </button>

          {/* Mobile Navigation Drawer Toggle */}
          <button 
            className="mobile-hamburger" 
            onClick={() => setMobileSidebarOpen((prev) => !prev)}
            aria-label="Toggle navigation drawer"
          >
            {mobileSidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Main Scaffold Grid */}
      <div className="layout-body">
        <Sidebar
          activeDocId={activeDocId}
          onSelectDoc={handleSelectDoc}
          isMobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="content-wrapper">
          <DocViewer doc={currentDoc} />
          
          <TableOfContents docContent={currentDoc?.content || ''} />
        </main>
      </div>

      {/* Search Modal Overlay */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDoc={handleSelectDoc}
      />
    </div>
  );
}
