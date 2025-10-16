import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import saveAs from 'file-saver';
import { LoadingSpinner } from './icons/LoadingSpinner';
import { DownloadIcon } from './icons/DownloadIcon';
import type { GroundingChunk } from '../types';

interface GeneratedContentProps {
  content: string;
  sources: GroundingChunk[];
  isLoading: boolean;
  error: string | null;
}

const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
};

const parseContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, index) => {
        // Strip any potential HTML tags first, as we only want to render via Markdown rules
        const cleanLine = line.replace(/<[^>]*>?/gm, '');

        if (cleanLine.startsWith('### ')) {
            return <h3 key={index} className="text-xl font-serif font-semibold mt-4 mb-2 text-accent">{parseBoldText(cleanLine.substring(4))}</h3>;
        }
        if (cleanLine.startsWith('## ')) {
            return <h2 key={index} className="text-2xl font-serif font-bold mt-6 mb-3 text-text-primary">{parseBoldText(cleanLine.substring(3))}</h2>;
        }
        if (cleanLine.startsWith('# ')) {
            return <h1 key={index} className="text-3xl font-serif font-bold mt-8 mb-4 text-text-primary">{parseBoldText(cleanLine.substring(2))}</h1>;
        }
        if (cleanLine.startsWith('* ') || cleanLine.startsWith('- ')) {
            return <li key={index} className="ml-5 list-disc">{parseBoldText(cleanLine.substring(2))}</li>;
        }
        if (cleanLine.trim() === '') {
            return <br key={index} />;
        }
        return <p key={index} className="mb-4 leading-relaxed">{parseBoldText(cleanLine)}</p>;
    });
};


export const GeneratedContent: React.FC<GeneratedContentProps> = ({ content, sources, isLoading, error }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const getFilename = () => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return 'conteudo-gerado';

    let title = lines.find(line => line.startsWith('# '))?.substring(2).trim();
    if (!title) {
        // Fallback: use the first line, stripping any markdown or HTML for a clean filename
        title = lines[0].trim().replace(/<[^>]*>?/gm, '').replace(/\*\*/g, '');
    }

    // Sanitize the title to be a valid filename, allowing portuguese chars
    return title.replace(/[^a-z0-9\u00C0-\u017F\s-]/gi, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'conteudo-gerado';
  };


  const handleDownloadPDF = () => {
    if (contentRef.current) {
        const filename = getFilename();
        html2canvas(contentRef.current, { scrollY: -window.scrollY, windowWidth: document.documentElement.offsetWidth, windowHeight: document.documentElement.offsetHeight }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4'
            });
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgHeight = canvas.height * pdfWidth / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdf.internal.pageSize.getHeight();

            while (heightLeft >= 0) {
              position = heightLeft - imgHeight;
              pdf.addPage();
              pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
              heightLeft -= pdf.internal.pageSize.getHeight();
            }
            
            pdf.save(`${filename}.pdf`);
        });
    }
  };

  const handleDownloadDOCX = () => {
    const filename = getFilename();

    const createRuns = (text: string): TextRun[] => {
        // Split text by bold markers, filter out empty strings, and map to TextRun objects
        return text.split(/(\*\*.*?\*\*)/g).filter(part => part).map(part => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return new TextRun({ text: part.slice(2, -2), bold: true });
            }
            return new TextRun(part);
        });
    };
    
    const docChildren = content.split('\n').map(line => {
        // Strip potential HTML tags from any line before processing
        const cleanLine = line.replace(/<[^>]*>?/gm, '');

        if (cleanLine.startsWith('### ')) {
            return new Paragraph({ heading: HeadingLevel.HEADING_3, children: createRuns(cleanLine.substring(4)) });
        }
        if (cleanLine.startsWith('## ')) {
            return new Paragraph({ heading: HeadingLevel.HEADING_2, children: createRuns(cleanLine.substring(3)) });
        }
        if (cleanLine.startsWith('# ')) {
            return new Paragraph({ heading: HeadingLevel.HEADING_1, children: createRuns(cleanLine.substring(2)) });
        }
        if (cleanLine.startsWith('* ') || cleanLine.startsWith('- ')) {
            return new Paragraph({ bullet: { level: 0 }, children: createRuns(cleanLine.substring(2)) });
        }
        
        return new Paragraph({ children: createRuns(cleanLine) });
    });

    const doc = new Document({
        sections: [{
            properties: {},
            children: docChildren,
        }],
    });

    Packer.toBlob(doc).then(blob => {
        saveAs(blob, `${filename}.docx`);
    });
  };

  const handleDownloadMD = () => {
    const filename = getFilename();
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    saveAs(blob, `${filename}.md`);
  };

  if (isLoading) {
    return (
      <div className="text-center p-12 bg-surface rounded-2xl shadow-lg">
        <LoadingSpinner className="mx-auto w-12 h-12 text-accent" />
        <h2 className="mt-4 text-xl font-serif text-text-primary">Gerando seu conteúdo...</h2>
        <p className="text-text-secondary mt-2">Aguarde um momento, a IA está pesquisando e escrevendo com carinho.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-12 bg-red-50 border border-red-200 rounded-2xl shadow-lg">
        <h2 className="text-xl font-serif text-red-700">Oops! Algo deu errado.</h2>
        <p className="text-red-600 mt-2">{error}</p>
      </div>
    );
  }

  if (!content) {
    return (
        <div className="text-center p-12 bg-surface rounded-2xl shadow-lg">
            <h2 className="text-xl font-serif text-text-primary">Seu conteúdo aparecerá aqui</h2>
            <p className="text-text-secondary mt-2">Preencha o formulário acima para começar a criar.</p>
        </div>
    );
  }
  
  const DownloadButton: React.FC<{onClick: () => void, children: React.ReactNode}> = ({onClick, children}) => (
    <button
        onClick={onClick}
        className="flex items-center gap-2 bg-secondary text-text-primary px-4 py-2 text-sm rounded-lg hover:bg-primary transition duration-200"
        aria-label={`Fazer download como ${children}`}
    >
        <DownloadIcon className="w-4 h-4" />
        {children}
    </button>
  );

  return (
    <div className="bg-surface p-8 rounded-2xl shadow-lg">
      <div className="flex justify-end items-center mb-6 gap-3">
        <span className="text-sm font-serif text-text-secondary mr-2">Exportar como:</span>
        <DownloadButton onClick={handleDownloadPDF}>PDF</DownloadButton>
        <DownloadButton onClick={handleDownloadDOCX}>DOCX</DownloadButton>
        <DownloadButton onClick={handleDownloadMD}>MD</DownloadButton>
      </div>
      <div ref={contentRef} className="prose-lg max-w-none prose-headings:font-serif prose-headings:text-text-primary prose-p:text-text-primary prose-li:text-text-primary">
        <div className="font-serif leading-relaxed text-lg text-text-primary">
            {parseContent(content)}
        </div>
        {sources && sources.length > 0 && (
            <div className="mt-12 pt-6 border-t border-secondary">
                <h4 className="font-serif text-lg font-semibold text-text-primary mb-3">Fontes da Pesquisa Web:</h4>
                <ul className="space-y-2 text-sm">
                    {sources.map((source, index) => source.web && (
                        <li key={index}>
                            <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline break-all">
                                {source.web.title || source.web.uri}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        )}
      </div>
    </div>
  );
};