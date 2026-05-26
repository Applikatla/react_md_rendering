import whatIsBlockchain from '../docs/what-is-blockchain.md?raw';
import howItWorks from '../docs/how-it-works.md?raw';
import miningAndConsensus from '../docs/mining-and-consensus.md?raw';
import smartContracts from '../docs/smart-contracts.md?raw';

// Registry of all documentation categories and files
export const docRegistry = [
  {
    category: "Getting Started",
    items: [
      {
        id: "what-is-blockchain",
        title: "What is Blockchain?",
        content: whatIsBlockchain,
        description: "Introduction to blockchain, decentralization, and ledger technologies."
      }
    ]
  },
  {
    category: "Core Architecture",
    items: [
      {
        id: "how-it-works",
        title: "How Blockchain Works",
        content: howItWorks,
        description: "Lifecycle of a transaction, block architecture, and peer-to-peer network nodes."
      }
    ]
  },
  {
    category: "Consensus & Security",
    items: [
      {
        id: "mining-and-consensus",
        title: "Mining and Consensus",
        content: miningAndConsensus,
        description: "What is mining? Detailed exploration of Proof of Work vs. Proof of Stake."
      }
    ]
  },
  {
    category: "Advanced Programmability",
    items: [
      {
        id: "smart-contracts",
        title: "Smart Contracts",
        content: smartContracts,
        description: "Self-executing contracts, gas, and decentralized application code anatomy."
      }
    ]
  }
];

// Helper to fetch flat list of all items
export const getFlatDocs = () => {
  return docRegistry.flatMap(category => 
    category.items.map(item => ({
      ...item,
      categoryName: category.category
    }))
  );
};

// Simple helper to find document by ID
export const getDocById = (id) => {
  return getFlatDocs().find(doc => doc.id === id);
};

/**
 * Robust in-memory search function.
 * Matches search queries against:
 * 1. Document Title
 * 2. Section Headers (h2, h3 in Markdown)
 * 3. Text Paragraphs
 * 
 * Returns array of matches with ranking scores and context snippets.
 */
export const searchDocs = (query) => {
  if (!query || query.trim() === "") return [];
  
  const cleanQuery = query.toLowerCase().trim();
  const docs = getFlatDocs();
  const results = [];
  
  docs.forEach(doc => {
    let score = 0;
    const snippets = [];
    
    // Rule 1: Match Title (Highest weight)
    if (doc.title.toLowerCase().includes(cleanQuery)) {
      score += 100;
    }
    
    // Parse Markdown lines to find section headers or paragraph matches
    const lines = doc.content.split('\n');
    let currentHeader = doc.title;
    
    lines.forEach((line, index) => {
      // Track current section header
      if (line.startsWith('## ')) {
        currentHeader = line.replace('## ', '').trim();
        if (currentHeader.toLowerCase().includes(cleanQuery)) {
          score += 40;
          snippets.push({
            type: 'header',
            header: currentHeader,
            text: `Section: ${currentHeader}`
          });
        }
      } else if (line.startsWith('### ')) {
        currentHeader = line.replace('### ', '').trim();
        if (currentHeader.toLowerCase().includes(cleanQuery)) {
          score += 30;
          snippets.push({
            type: 'header',
            header: currentHeader,
            text: `Subsection: ${currentHeader}`
          });
        }
      } else {
        // Rule 2: Match content paragraphs
        const cleanLine = line.trim();
        if (cleanLine && !cleanLine.startsWith('#') && !cleanLine.startsWith('---') && !cleanLine.startsWith('`')) {
          const matchIndex = cleanLine.toLowerCase().indexOf(cleanQuery);
          if (matchIndex !== -1) {
            score += 10; // 10 points per match
            
            // Extract a window of characters around the match for the snippet
            const start = Math.max(0, matchIndex - 40);
            const end = Math.min(cleanLine.length, matchIndex + cleanQuery.length + 60);
            let textSnippet = cleanLine.substring(start, end);
            
            // Add ellipsis if truncated
            if (start > 0) textSnippet = '...' + textSnippet;
            if (end < cleanLine.length) textSnippet = textSnippet + '...';
            
            snippets.push({
              type: 'content',
              header: currentHeader,
              text: textSnippet
            });
          }
        }
      }
    });
    
    if (score > 0) {
      results.push({
        id: doc.id,
        title: doc.title,
        category: doc.categoryName,
        score,
        // Limit to top 2 context snippets per document to keep display clean
        snippets: snippets.slice(0, 2)
      });
    }
  });
  
  // Sort results by relevance score descending
  return results.sort((a, b) => b.score - a.score);
};
