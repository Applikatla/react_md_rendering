import React from 'react';
import { Compass, Cpu, ShieldCheck, Binary, ChevronRight } from 'lucide-react';
import { docRegistry } from '../utils/docRegistry';

// Category to Lucide Icon mapping
const categoryIcons = {
  "Getting Started": Compass,
  "Core Architecture": Cpu,
  "Consensus & Security": ShieldCheck,
  "Advanced Programmability": Binary
};

export default function Sidebar({ activeDocId, onSelectDoc, isMobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Mobile background shade overlay */}
      <div 
        className={`mobile-overlay ${isMobileOpen ? 'mobile-open' : ''}`} 
        onClick={onCloseMobile}
      />
      
      <aside className={`sidebar-nav ${isMobileOpen ? 'mobile-open' : ''}`}>
        {docRegistry.map((categoryGroup, index) => {
          const IconComponent = categoryIcons[categoryGroup.category] || Compass;
          
          return (
            <div key={index} className="sidebar-category">
              <div className="category-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <IconComponent size={14} className="category-icon" style={{ color: 'var(--accent-indigo)' }} />
                <span>{categoryGroup.category}</span>
              </div>
              <ul className="category-list">
                {categoryGroup.items.map((item) => {
                  const isActive = item.id === activeDocId;
                  return (
                    <li key={item.id}>
                      <a
                        className={`nav-item-link ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          onSelectDoc(item.id);
                          onCloseMobile();
                        }}
                      >
                        <ChevronRight 
                          size={12} 
                          style={{ 
                            opacity: isActive ? 1 : 0, 
                            transform: isActive ? 'rotate(90deg)' : 'none',
                            transition: 'all 0.2s ease',
                            color: 'var(--accent-cyan)'
                          }} 
                        />
                        <span>{item.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </aside>
    </>
  );
}
