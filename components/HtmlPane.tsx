
import React, { useState } from 'react';
import { CopyIcon, DownloadIcon } from './icons';

interface HtmlPaneProps {
  htmlContent: string;
}

export const HtmlPane: React.FC<HtmlPaneProps> = ({ htmlContent }) => {
    const [copyText, setCopyText] = useState('Copy');

    const handleCopy = () => {
        navigator.clipboard.writeText(htmlContent).then(() => {
            setCopyText('Copied!');
            setTimeout(() => setCopyText('Copy'), 2000);
        });
    };

    const handleDownload = () => {
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mathmark_output.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

  return (
    <div className="flex flex-col md:w-1/3 bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden">
      <div className="flex justify-between items-center p-2 bg-gray-700/50 border-b border-gray-700">
        <h2 className="font-semibold text-sm text-gray-300">HTML Source</h2>
        <div className="flex gap-2">
            <button
                onClick={handleCopy}
                className="flex items-center px-3 py-1 text-xs bg-gray-600 hover:bg-gray-500 rounded-md transition-colors text-white"
                title="Copy HTML to clipboard"
            >
                <CopyIcon className="w-4 h-4 mr-1.5" />
                {copyText}
            </button>
            <button
                onClick={handleDownload}
                className="flex items-center px-3 py-1 text-xs bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors text-white"
                title="Download as .html file"
            >
                <DownloadIcon className="w-4 h-4 mr-1.5" />
                Download
            </button>
        </div>
      </div>
      <pre className="flex-grow w-full p-4 bg-gray-900 text-gray-400 text-xs overflow-auto">
        <code>
            {htmlContent}
        </code>
      </pre>
    </div>
  );
};
