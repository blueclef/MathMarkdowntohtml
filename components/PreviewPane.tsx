import React, { useEffect, useRef, useState, useCallback } from 'react';
import type { Status } from '../types';
import { CopyIcon, DownloadIcon } from './icons';
import { generateStandaloneHtml } from '../services/markdownService';

declare global {
  interface Window {
    MathJax?: {
      typesetPromise: (elements?: HTMLElement[]) => Promise<void>;
    };
  }
}

interface PreviewPaneProps {
  htmlContent: string;
  setStatus: (status: Status) => void;
  setError: (error: string | null) => void;
  isTabbed?: boolean;
}

/**
 * Generates clipboard data from an HTML element.
 * Creates a rich HTML version and a plain text version where MathJax
 * elements are replaced with their raw LaTeX source code.
 * @param sourceElement The HTML element to process.
 * @returns An object with `htmlText` and `plainText`.
 */
const getClipboardData = (sourceElement: HTMLElement) => {
    // Create a clone to avoid manipulating the live DOM.
    const contentClone = sourceElement.cloneNode(true) as HTMLElement;
    
    // Clean up "Copy LaTeX" popups from the clone.
    contentClone.querySelectorAll('.latex-copy-popup').forEach(el => el.remove());

    // The HTML version is the cleaned clone's innerHTML.
    const htmlText = contentClone.innerHTML;
    
    // In the same clone, replace MathJax containers with their LaTeX source for plain text.
    contentClone.querySelectorAll('mjx-container').forEach(container => {
      const script = container.querySelector('script[type^="math/tex"]');
      if (script && script.textContent) {
        const latexNode = document.createTextNode(script.textContent);
        container.parentNode?.replaceChild(latexNode, container);
      }
    });
    
    // Get innerText from the modified clone to get the plain text version.
    const plainText = contentClone.innerText;

    return { htmlText, plainText };
}


export const PreviewPane: React.FC<PreviewPaneProps> = ({ htmlContent, setStatus, setError, isTabbed = false }) => {
  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [copyText, setCopyText] = useState('Copy');

  const setupLatexCopyListeners = useCallback(() => {
    if (!previewRef.current) return;

    const containers = previewRef.current.querySelectorAll('mjx-container');
    containers.forEach((container) => {
      // Prevent adding multiple popups
      if (container.querySelector('.latex-copy-popup')) {
        return;
      }

      const popup = document.createElement('div');
      popup.className = 'latex-copy-popup';
      popup.textContent = 'Copy LaTeX';
      
      popup.addEventListener('click', (e) => {
        e.stopPropagation();
        const script = container.querySelector('script[type^="math/tex"]');
        if (script) {
          navigator.clipboard.writeText(script.textContent || '').then(() => {
            popup.textContent = 'Copied!';
            setTimeout(() => {
                popup.textContent = 'Copy LaTeX';
            }, 2000);
          }).catch(err => {
             console.error('Failed to copy LaTeX:', err);
             popup.textContent = 'Failed!';
             setTimeout(() => {
                popup.textContent = 'Copy LaTeX';
            }, 2000);
          });
        }
      });
      container.style.position = 'relative'; // Needed for absolute positioning of popup
      container.appendChild(popup);
    });
  }, []);


  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.innerHTML = htmlContent;
      if (htmlContent && window.MathJax) {
        setStatus('Typesetting...');
        window.MathJax.typesetPromise([previewRef.current])
          .then(() => {
            setStatus('Ready');
            setupLatexCopyListeners();
          })
          .catch((err) => {
            console.error("MathJax typesetting error:", err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to render equations.';
            setError(`MathJax Error: ${errorMessage}`);
            setStatus('Error');
          });
      } else if (!htmlContent) {
        setStatus('Ready');
      }
    }
  }, [htmlContent, setStatus, setError, setupLatexCopyListeners]);
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
        if (document.activeElement === containerRef.current) {
          event.preventDefault();
          
          const selection = window.getSelection();
          if (selection && previewRef.current) {
            const range = document.createRange();
            range.selectNodeContents(previewRef.current);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Effect to handle Ctrl+C (or Cmd+C) copy events within the preview pane.
  useEffect(() => {
    const previewElement = previewRef.current;
    if (!previewElement) return;

    const handleCopyEvent = (event: ClipboardEvent) => {
        const selection = document.getSelection();
        // Check if the selection is valid and is inside the preview pane.
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
        if (!previewElement.contains(selection.anchorNode) || !previewElement.contains(selection.focusNode)) return;
        if (!event.clipboardData) return;

        event.preventDefault();

        const selectedFragment = selection.getRangeAt(0).cloneContents();
        const container = document.createElement('div');
        container.appendChild(selectedFragment);

        const { htmlText, plainText } = getClipboardData(container);
        
        event.clipboardData.setData('text/html', htmlText);
        event.clipboardData.setData('text/plain', plainText);

        setCopyText('Copied!');
        setTimeout(() => setCopyText('Copy'), 2000);
    };

    previewElement.addEventListener('copy', handleCopyEvent);

    return () => {
        previewElement.removeEventListener('copy', handleCopyEvent);
    };
  }, []);

  const handleCopy = async () => {
    if (!previewRef.current) return;
  
    try {
      const { htmlText, plainText } = getClipboardData(previewRef.current);
  
      const htmlBlob = new Blob([htmlText], { type: 'text/html' });
      const textBlob = new Blob([plainText], { type: 'text/plain' });
  
      const clipboardItem = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob,
      });
  
      await navigator.clipboard.write([clipboardItem]);
  
      setCopyText('Copied!');
    } catch (err) {
      console.error('Failed to copy rich text, falling back to plain text.', err);
      // Fallback for older browsers or environments
      try {
        const { plainText } = getClipboardData(previewRef.current);
        await navigator.clipboard.writeText(plainText);
        setCopyText('Copied!');
      } catch (fallbackErr) {
        console.error('Fallback plain text copy failed:', fallbackErr);
        setCopyText('Failed');
      }
    } finally {
        setTimeout(() => setCopyText('Copy'), 2000);
    }
  };

  const handleDownload = () => {
    const fullHtml = generateStandaloneHtml(previewRef.current?.innerHTML || htmlContent);
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathmark_preview.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleContainerClick = () => {
    containerRef.current?.focus();
  };

  const wrapperClass = isTabbed
    ? "flex flex-col h-full bg-gray-800"
    : "flex flex-col md:w-1/3 bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden";

  return (
    <div
      ref={containerRef}
      className={`${wrapperClass} focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-inset transition-shadow duration-200`}
      tabIndex={-1}
      onClick={handleContainerClick}
      aria-label="Rendered Preview Pane"
    >
      <div className="flex justify-between items-center p-2 bg-gray-700/50 border-b border-gray-700">
        <h2 className="font-semibold text-sm text-gray-300">Rendered Preview</h2>
        <div className="flex gap-2">
            <button
                onClick={handleCopy}
                className="flex items-center px-3 py-1 text-xs bg-gray-600 hover:bg-gray-500 rounded-md transition-colors text-white"
                title="Copy rendered text"
            >
                <CopyIcon className="w-4 h-4 mr-1.5" />
                {copyText}
            </button>
            <button
                onClick={handleDownload}
                className="flex items-center px-3 py-1 text-xs bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors text-white"
                title="Download rendered preview as .html"
            >
                <DownloadIcon className="w-4 h-4 mr-1.5" />
                Download
            </button>
        </div>
      </div>
      <div
        ref={previewRef}
        className="prose prose-invert max-w-none flex-grow p-4 overflow-y-auto"
      ></div>
    </div>
  );
};
