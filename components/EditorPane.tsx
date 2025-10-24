import React, { useRef } from 'react';
import { UploadIcon } from './icons';

interface EditorPaneProps {
  value: string;
  onChange: (value: string) => void;
  onFileSelect: (file: File) => void;
}

export const EditorPane: React.FC<EditorPaneProps> = ({ value, onChange, onFileSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col md:w-1/2 bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden focus-within:ring-2 focus-within:ring-cyan-500 focus-within:ring-inset transition-shadow duration-200">
      <div className="flex justify-between items-center p-2 bg-gray-700/50 border-b border-gray-700">
        <h2 className="font-semibold text-sm text-gray-300">Markdown Input</h2>
        <button
          onClick={handleUploadClick}
          className="flex items-center px-3 py-1 text-xs bg-cyan-600 hover:bg-cyan-700 rounded-md transition-colors text-white"
          title="Upload .md file"
        >
          <UploadIcon className="w-4 h-4 mr-1.5" />
          Upload File
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".md,.markdown,.txt"
        />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-grow w-full p-4 bg-gray-900 text-gray-200 resize-none focus:outline-none font-mono text-sm leading-6"
        spellCheck="false"
        placeholder="Type or paste your Markdown here..."
      />
    </div>
  );
};
