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

type ActiveTab = 'preview' | 'html';

const App: React.FC = () => {
  const [markdown, setMarkdown] = useState<string>(DEFAULT_MARKDOWN);
  const [renderedHtml, setRenderedHtml] = useState<string>('');
  const [standaloneHtml, setStandaloneHtml] = useState<string>('');
  const [status, setStatus] = useState<Status>('Ready');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('preview');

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

  const getTabClass = (tabName: ActiveTab) => {
    return `px-4 py-2 text-sm font-medium border-b-2 focus:outline-none transition-colors ${
      activeTab === tabName
        ? 'border-cyan-400 text-cyan-300'
        : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'
    }`;
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden p-2 gap-2">
        <EditorPane
          value={markdown}
          onChange={setMarkdown}
          onFileSelect={handleFileSelect}
        />
        <div className="flex flex-col md:w-1/2 bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-700 bg-gray-700/50 px-2" role="tablist">
            <button
              id="tab-preview"
              onClick={() => setActiveTab('preview')}
              className={getTabClass('preview')}
              aria-selected={activeTab === 'preview'}
              aria-controls="tabpanel-preview"
              role="tab"
            >
              Rendered Preview
            </button>
            <button
              id="tab-html"
              onClick={() => setActiveTab('html')}
              className={getTabClass('html')}
              aria-selected={activeTab === 'html'}
              aria-controls="tabpanel-html"
              role="tab"
            >
              HTML Source
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-grow overflow-hidden">
            {activeTab === 'preview' ? (
              <div id="tabpanel-preview" role="tabpanel" aria-labelledby="tab-preview" className="h-full">
                <PreviewPane
                  htmlContent={renderedHtml}
                  setStatus={setStatus}
                  setError={setError}
                  isTabbed={true}
                />
              </div>
            ) : (
              <div id="tabpanel-html" role="tabpanel" aria-labelledby="tab-html" className="h-full">
                <HtmlPane
                  htmlContent={standaloneHtml}
                  isTabbed={true}
                />
              </div>
            )}
          </div>
        </div>
      </main>
      <StatusBar status={status} error={error} />
    </div>
  );
};

export default App;
