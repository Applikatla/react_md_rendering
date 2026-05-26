import React, { useEffect, useState } from 'react';

export default function TableOfContents({ docContent }) {
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState('');

  // Re-run whenever the document content changes to extract headings from the DOM
  useEffect(() => {
    // Timeout gives react-markdown a tiny frame to completely mount the rendered elements
    const timer = setTimeout(() => {
      const headingElements = Array.from(document.querySelectorAll('.markdown-body h2, .markdown-body h3'));
      
      const parsedHeadings = headingElements.map((el) => ({
        id: el.id,
        text: el.textContent.replace('#', '').trim(),
        level: el.tagName.toLowerCase(), // 'h2' or 'h3'
      }));
      
      setHeadings(parsedHeadings);

      if (parsedHeadings.length > 0) {
        setActiveId(parsedHeadings[0].id);
      }

      // Configure Intersection Observer to track scrolling headings
      const observerCallback = (entries) => {
        // Track the element that is intersecting closest to our top margin boundary
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          // If multiple are visible, pick the first one
          setActiveId(visibleEntries[0].target.id);
        }
      };

      const observerOptions = {
        root: null,
        // Trigger highlight when a heading enters the top 25% of the viewport window
        rootMargin: '-80px 0px -75% 0px',
        threshold: 0.1,
      };

      const observer = new IntersectionObserver(observerCallback, observerOptions);
      headingElements.forEach((el) => observer.observe(el));

      return () => {
        headingElements.forEach((el) => observer.unobserve(el));
        observer.disconnect();
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [docContent]);

  const handleScrollToHeading = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      // Offset scrolling slightly to account for the sticky header
      const headerOffset = 85;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
      
      setActiveId(id);
    }
  };

  if (headings.length === 0) return null;

  return (
    <aside className="toc-sidebar animate-fade-in">
      <div className="toc-title">On This Page</div>
      <ul className="toc-list">
        {headings.map((heading) => (
          <li
            key={heading.id}
            className={`toc-item ${heading.level} ${activeId === heading.id ? 'active' : ''}`}
          >
            <a
              href={`#${heading.id}`}
              className="toc-item-link"
              onClick={(e) => handleScrollToHeading(e, heading.id)}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
