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
}

export const PreviewPane: React.FC<PreviewPaneProps> = ({ htmlContent, setStatus, setError }) => {
  const previewRef = useRef<HTMLDivElement>(null);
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

  const handleCopy = async () => {
    if (!previewRef.current) return;
  
    try {
      // Create a clone of the preview content to manipulate without affecting the live DOM.
      const contentClone = previewRef.current.cloneNode(true) as HTMLElement;
      
      // Remove all "Copy LaTeX" popups from the clone to ensure they aren't copied.
      contentClone.querySelectorAll('.latex-copy-popup').forEach(el => el.remove());
  
      const plainText = contentClone.innerText;
      const htmlText = contentClone.innerHTML;
  
      const htmlBlob = new Blob([htmlText], { type: 'text/html' });
      const textBlob = new Blob([plainText], { type: 'text/plain' });
  
      // Use the Clipboard API to write both HTML and plain text versions.
      const clipboardItem = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob,
      });
  
      await navigator.clipboard.write([clipboardItem]);
  
      setCopyText('Copied!');
    } catch (err) {
      console.error('Failed to copy rich text, falling back to plain text.', err);
      // Fallback for older browsers or environments that don't support rich text copy
      try {
        const contentClone = previewRef.current.cloneNode(true) as HTMLElement;
        contentClone.querySelectorAll('.latex-copy-popup').forEach(el => el.remove());
        await navigator.clipboard.writeText(contentClone.innerText);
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

  return (
    <div className="flex flex-col md:w-1/3 bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden">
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