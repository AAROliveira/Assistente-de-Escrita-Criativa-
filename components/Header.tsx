import React from 'react';
import { SparkleIcon } from './icons/SparkleIcon';

export const Header: React.FC = () => {
  return (
    <header className="py-6 px-4">
      <div className="container mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
            <SparkleIcon className="w-8 h-8 text-accent" />
            <h1 className="text-4xl font-serif font-semibold text-text-primary tracking-tight">
                Assistente de Escrita Criativa
            </h1>
            <SparkleIcon className="w-8 h-8 text-accent" />
        </div>
        <p className="text-lg text-text-secondary">
          Transforme suas ideias em conteúdo poderoso sobre produtividade e bem-estar feminino.
        </p>
      </div>
    </header>
  );
};