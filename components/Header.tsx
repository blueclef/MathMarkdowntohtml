
import React from 'react';
import { LogoIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="flex items-center p-3 border-b border-gray-700 bg-gray-800 shadow-md">
      <LogoIcon className="w-8 h-8 mr-3 text-cyan-400" />
      <h1 className="text-xl font-bold text-white">
        MathMark <span className="font-light text-gray-400">Markdown & Math Converter</span>
      </h1>
    </header>
  );
};
