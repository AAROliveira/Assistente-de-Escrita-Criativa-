import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { GeneratedContent } from './components/GeneratedContent';
import { generateContent } from './services/geminiService';
import type { FormState, GeneratedContentState } from './types';

const App: React.FC = () => {
  const [generatedContent, setGeneratedContent] = useState<GeneratedContentState>({ text: '', sources: [] });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (formData: FormState) => {
    setIsLoading(true);
    setError(null);
    setGeneratedContent({ text: '', sources: [] });
    try {
      const result = await generateContent(formData);
      setGeneratedContent(result);
    } catch (e) {
      console.error(e);
      setError('Ocorreu um erro ao gerar o conteúdo. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-base text-text-primary">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-surface p-8 rounded-2xl shadow-lg">
          <InputForm onGenerate={handleGenerate} isLoading={isLoading} />
        </div>
        
        <div className="mt-12">
          <GeneratedContent 
            content={generatedContent.text} 
            sources={generatedContent.sources}
            isLoading={isLoading} 
            error={error} 
          />
        </div>
      </main>
      <footer className="text-center py-6 text-text-secondary text-sm">
        <p>Criado com IA por Gemini</p>
      </footer>
    </div>
  );
};

export default App;