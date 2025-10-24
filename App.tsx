
import React, { useState, useEffect, useCallback } from 'react';
import { EditorPane } from './components/EditorPane';
import { PreviewPane } from './components/PreviewPane';
import { HtmlPane } from './components/HtmlPane';
import { Header } from './components/Header';
import { StatusBar } from './components/StatusBar';
import { useDebounce } from './hooks/useDebounce';
import { processMarkdown, generateStandaloneHtml } from './services/markdownService';
import { Status } from './types';
import { DEFAULT_MARKDOWN } from './constants';

const App: React.FC = () => {
  const [markdown, setMarkdown] = useState<string>(DEFAULT_MARKDOWN);
  const [renderedHtml, setRenderedHtml] = useState<string>('');
  const [standaloneHtml, setStandaloneHtml] = useState<string>('');
  const [status, setStatus] = useState<Status>('Ready');
  const [error, setError] = useState<string | null>(null);

  const debouncedMarkdown = useDebounce(markdown, 300);

  useEffect(() => {
    const process = async () => {
      if (!debouncedMarkdown.trim()) {
        setRenderedHtml('');
        setStandaloneHtml('');
        setStatus('Ready');
        setError(null);
        return;
      }
      setStatus('Processing...');
      setError(null);
      try {
        const result = await processMarkdown(debouncedMarkdown);
        setRenderedHtml(result);
        const fullHtml = generateStandaloneHtml(result);
        setStandaloneHtml(fullHtml);
        // Status will be updated by PreviewPane after typesetting attempt
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
        setError(`Processing Error: ${errorMessage}`);
        setStatus('Error');
      }
    };
    process();
  }, [debouncedMarkdown]);

  const handleFileSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setMarkdown(text);
    };
    reader.onerror = () => {
        setError("Error reading file.");
        setStatus('Error');
    }
    reader.readAsText(file);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden p-2 gap-2">
        <EditorPane
          value={markdown}
          onChange={setMarkdown}
          onFileSelect={handleFileSelect}
        />
        <PreviewPane
          htmlContent={renderedHtml}
          setStatus={setStatus}
          setError={setError}
        />
        <HtmlPane htmlContent={standaloneHtml} />
      </main>
      <StatusBar status={status} error={error} />
    </div>
  );
};

export default App;