import React, { useState } from 'react';
import type { FormState } from '../types';
import { FORMAT_OPTIONS, MEDIUM_OPTIONS } from '../constants';
import { LinkIcon } from './icons/LinkIcon';
import { FileIcon } from './icons/FileIcon';
import { LoadingSpinner } from './icons/LoadingSpinner';

interface InputFormProps {
  onGenerate: (formData: FormState) => void;
  isLoading: boolean;
}

const Label: React.FC<{ htmlFor: string; children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block text-md font-serif font-medium text-text-primary mb-2">{children}</label>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full px-4 py-2 bg-base border border-secondary rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition duration-200 text-text-primary" />
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className="w-full px-4 py-2 bg-base border border-secondary rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition duration-200 text-text-primary" />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2 bg-base border border-secondary rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition duration-200 text-text-primary" />
);


export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [formState, setFormState] = useState<FormState>({
    theme: '',
    targetAudience: '',
    format: FORMAT_OPTIONS[0],
    publicationMedium: MEDIUM_OPTIONS[0],
    youtubeLinks: [],
    sourceText: ''
  });
  const [customFormat, setCustomFormat] = useState('');
  const [customMedium, setCustomMedium] = useState('');
  const [currentLink, setCurrentLink] = useState('');
  
  const isCustomFormat = formState.format === 'Outro (especificar)';
  const isCustomMedium = formState.publicationMedium === 'Outro (especificar)';

  const handleChange = <T,>(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, field: keyof T) => {
    setFormState(prev => ({ ...prev, [field]: e.target.value }));
  };

  const addLink = () => {
    if (currentLink && !formState.youtubeLinks.includes(currentLink)) {
        try {
            new URL(currentLink); // Validate URL
            setFormState(prev => ({ ...prev, youtubeLinks: [...prev.youtubeLinks, currentLink] }));
            setCurrentLink('');
        } catch (_) {
            alert('Por favor, insira um URL válido.');
        }
    }
  };

  const removeLink = (linkToRemove: string) => {
    setFormState(prev => ({ ...prev, youtubeLinks: prev.youtubeLinks.filter(link => link !== linkToRemove) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalFormat = isCustomFormat ? customFormat : formState.format;
    const finalMedium = isCustomMedium ? customMedium : formState.publicationMedium;

    if (!formState.theme || !formState.targetAudience || !finalFormat || !finalMedium) {
      alert("Por favor, preencha os campos obrigatórios: Tema, Público-Alvo, Formato e Meio.");
      return;
    }
    
    onGenerate({
        ...formState,
        format: finalFormat,
        publicationMedium: finalMedium,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <Label htmlFor="theme">Tema a ser abordado *</Label>
          <Textarea id="theme" rows={3} value={formState.theme} onChange={(e) => handleChange(e, 'theme')} placeholder="Ex: Como criar uma rotina matinal que energiza" required/>
        </div>
        <div>
          <Label htmlFor="targetAudience">Público-alvo *</Label>
          <Textarea id="targetAudience" rows={3} value={formState.targetAudience} onChange={(e) => handleChange(e, 'targetAudience')} placeholder="Ex: Mulheres empreendedoras de 25-40 anos que se sentem sobrecarregadas" required/>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
            <Label htmlFor="format">Formato *</Label>
            <Select id="format" value={formState.format} onChange={(e) => handleChange(e, 'format')} required>
                {FORMAT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </Select>
            {isCustomFormat && <Input type="text" value={customFormat} onChange={e => setCustomFormat(e.target.value)} placeholder="Especifique o formato" className="mt-2" required />}
        </div>
        <div>
            <Label htmlFor="publicationMedium">Meio de publicação *</Label>
            <Select id="publicationMedium" value={formState.publicationMedium} onChange={(e) => handleChange(e, 'publicationMedium')} required>
                {MEDIUM_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </Select>
            {isCustomMedium && <Input type="text" value={customMedium} onChange={e => setCustomMedium(e.target.value)} placeholder="Especifique o meio" className="mt-2" required />}
        </div>
      </div>

      <div>
        <Label htmlFor="youtubeLinks">Materiais fonte: Links do YouTube</Label>
        <div className="flex gap-2">
            <div className="relative flex-grow">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <Input id="youtubeLinks" type="url" value={currentLink} onChange={e => setCurrentLink(e.target.value)} placeholder="https://youtube.com/watch?v=..." className="pl-10"/>
            </div>
            <button type="button" onClick={addLink} className="bg-secondary text-text-primary px-4 py-2 rounded-lg hover:bg-primary transition">Adicionar</button>
        </div>
        <ul className="mt-3 space-y-1">
            {formState.youtubeLinks.map(link => (
                <li key={link} className="flex items-center justify-between bg-base p-2 rounded-md text-sm">
                    <span className="truncate text-text-secondary">{link}</span>
                    <button type="button" onClick={() => removeLink(link)} className="text-accent font-bold ml-2">X</button>
                </li>
            ))}
        </ul>
      </div>

      <div>
        <Label htmlFor="sourceText">Materiais fonte: Cole o conteúdo de arquivos (PDF, TXT, DOCX)</Label>
        <div className="relative">
            <FileIcon className="absolute left-3 top-4 w-5 h-5 text-text-secondary" />
            <Textarea id="sourceText" rows={8} value={formState.sourceText} onChange={(e) => handleChange(e, 'sourceText')} placeholder="Cole aqui o texto de seus documentos de referência..." className="pl-10"/>
        </div>
      </div>

      <div className="text-center pt-4">
        <button type="submit" disabled={isLoading} className="bg-accent text-white font-bold py-3 px-12 rounded-full text-lg hover:opacity-90 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed w-full md:w-auto flex items-center justify-center gap-3">
            {isLoading ? <><LoadingSpinner /> Gerando...</> : 'Gerar Conteúdo'}
        </button>
        <p className="text-xs text-text-secondary mt-4 max-w-lg mx-auto">
            Aviso: Ao fornecer materiais fonte (links, textos), você confirma que tem o direito de usá-los e assume a responsabilidade pela propriedade do conteúdo compartilhado.
        </p>
      </div>
    </form>
  );
};