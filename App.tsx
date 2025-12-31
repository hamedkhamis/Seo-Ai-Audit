import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import { fetchPageHtml, analyzeSeo } from './services/geminiService';
import { Button, Input, Card, Badge } from './components/Components';
import { AppState, AuditSection } from './types';
import { 
  Globe, 
  Search, 
  AlertTriangle, 
  Zap, 
  BarChart, 
  FileText, 
  Target, 
  Eye, 
  Cpu, 
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Copy,
  Plus,
  X,
  Swords
} from 'lucide-react';

const SECTIONS_CONFIG: Record<string, { icon: React.ElementType, color: 'red' | 'yellow' | 'blue' | 'green' }> = {
  '1️⃣': { icon: AlertTriangle, color: 'red' },
  '2️⃣': { icon: Zap, color: 'yellow' },
  '3️⃣': { icon: BarChart, color: 'blue' },
  '4️⃣': { icon: FileText, color: 'blue' },
  '5️⃣': { icon: Target, color: 'blue' },
  '6️⃣': { icon: Eye, color: 'green' },
  '7️⃣': { icon: Cpu, color: 'blue' },
  '8️⃣': { icon: CheckCircle, color: 'green' },
  '9️⃣': { icon: Swords, color: 'blue' },
};

const Header = () => (
  <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
    <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
          <Search className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          SEO Audit AI
        </h1>
      </div>
    </div>
  </header>
);

const EmptyState = ({ onAnalyze }: { onAnalyze: (url: string, html?: string, competitors?: string[]) => void }) => {
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'url' | 'paste'>('url');
  const [pastedHtml, setPastedHtml] = useState('');
  const [showCompetitors, setShowCompetitors] = useState(false);
  const [competitorUrls, setCompetitorUrls] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'url' && url) onAnalyze(url, undefined, competitorUrls);
    if (mode === 'paste' && pastedHtml) onAnalyze('Manual Input', pastedHtml, competitorUrls);
  };

  const addCompetitor = () => {
    if (competitorUrls.length < 3) {
      setCompetitorUrls([...competitorUrls, '']);
    }
  };

  const removeCompetitor = (index: number) => {
    const newUrls = [...competitorUrls];
    newUrls.splice(index, 1);
    setCompetitorUrls(newUrls);
  };

  const updateCompetitor = (index: number, value: string) => {
    const newUrls = [...competitorUrls];
    newUrls[index] = value;
    setCompetitorUrls(newUrls);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 animate-fade-in py-10">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-white">Analyze any website</h2>
          <p className="text-slate-400">
            Enter a URL to perform a deep, AI-powered SEO audit covering technical, semantic, and modern ranking signals.
          </p>
        </div>

        <Card className="shadow-2xl shadow-blue-900/20">
          <div className="flex border-b border-slate-700 mb-4 pb-2 gap-4">
             <button 
               onClick={() => setMode('url')}
               className={`pb-2 text-sm font-medium transition-colors ${mode === 'url' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-300'}`}
             >
               By URL
             </button>
             <button 
               onClick={() => setMode('paste')}
               className={`pb-2 text-sm font-medium transition-colors ${mode === 'paste' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-300'}`}
             >
               Paste HTML
             </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'url' ? (
              <Input 
                placeholder="https://example.com" 
                type="url" 
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoFocus
              />
            ) : (
               <textarea
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-300 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                placeholder="Paste full HTML source code here..."
                value={pastedHtml}
                onChange={(e) => setPastedHtml(e.target.value)}
                required
              />
            )}

            {/* Competitor Section */}
            <div className="pt-2">
              <button 
                type="button"
                onClick={() => setShowCompetitors(!showCompetitors)}
                className="flex items-center text-sm font-medium text-slate-400 hover:text-blue-400 transition-colors"
              >
                {showCompetitors ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
                {showCompetitors ? 'Hide Competitors' : 'Add Competitors (Optional)'}
              </button>

              {showCompetitors && (
                <div className="mt-3 space-y-3 animate-slide-down">
                  {competitorUrls.map((compUrl, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input 
                        placeholder={`Competitor URL ${idx + 1}`}
                        type="url"
                        value={compUrl}
                        onChange={(e) => updateCompetitor(idx, e.target.value)}
                        className="text-sm"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => removeCompetitor(idx)}
                        className="p-3 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-xl transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {competitorUrls.length < 3 && (
                    <button
                      type="button"
                      onClick={addCompetitor}
                      className="w-full py-2 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:text-blue-400 hover:border-blue-400/50 hover:bg-slate-800/50 transition-all text-sm flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Add Competitor
                    </button>
                  )}
                </div>
              )}
            </div>
            
            <Button type="submit" className="w-full group">
              Start Audit
              <Globe className="w-4 h-4 ml-2 group-hover:rotate-12 transition-transform" />
            </Button>
          </form>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          {['E-E-A-T Signals', 'Core Web Vitals', 'Semantic HTML', 'Competitor Benchmarking'].map((tag) => (
            <div key={tag} className="flex items-center gap-2 p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
              <CheckCircle className="w-4 h-4 text-blue-500/70" />
              <span className="text-sm text-slate-400">{tag}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const LoadingState = ({ status, url }: { status: AppState, url: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
    <div className="relative mb-8">
      <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse rounded-full"></div>
      <div className="relative bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-xl">
         {status === AppState.FETCHING_HTML ? (
           <Globe className="w-10 h-10 text-blue-400 animate-pulse" />
         ) : (
           <Cpu className="w-10 h-10 text-indigo-400 animate-pulse" />
         )}
      </div>
    </div>
    
    <h3 className="text-xl font-semibold text-white mb-2">
      {status === AppState.FETCHING_HTML ? 'Fetching Content...' : 'Analyzing SEO Signals...'}
    </h3>
    <p className="text-slate-400 max-w-xs mx-auto text-sm">
      {status === AppState.FETCHING_HTML 
        ? `Accessing ${url} and competitor data...` 
        : 'Identifying critical issues, quick wins, and performing gap analysis via Gemini AI.'}
    </p>

    <div className="w-full max-w-xs bg-slate-800 rounded-full h-1.5 mt-8 overflow-hidden">
      <div className="bg-blue-500 h-full rounded-full animate-progress-indeterminate"></div>
    </div>
  </div>
);

const ResultView = ({ data, url, onReset }: { data: string, url: string, onReset: () => void }) => {
  const [sections, setSections] = useState<AuditSection[]>([]);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    // Parse the markdown response into sections based on the number emojis
    const parts = data.split(/(?=\d️⃣)/g).filter(part => part.trim().length > 0);
    
    const parsedSections = parts.map((part, index) => {
      const lines = part.trim().split('\n');
      const titleLine = lines[0];
      const content = lines.slice(1).join('\n').trim();
      const emoji = titleLine.substring(0, 3); // Grab the emoji 1️⃣, 2️⃣ etc.
      const titleText = titleLine.substring(3).trim(); // Remove emoji

      return {
        id: `section-${index}`,
        title: titleText || "Audit Section",
        content: content,
        icon: emoji
      };
    });

    setSections(parsedSections);
    // Expand the first section by default
    if (parsedSections.length > 0) setExpandedSection(parsedSections[0].id);
  }, [data]);

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(data);
    alert('Full report copied to clipboard!');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pb-20 pt-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onReset} className="flex items-center text-slate-400 hover:text-white transition-colors text-sm font-medium">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Search
        </button>
        <div className="flex items-center gap-2">
           <button onClick={copyToClipboard} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
             <Copy className="w-4 h-4" />
           </button>
        </div>
      </div>

      <div className="mb-8">
        <Badge color="blue">Audit Complete</Badge>
        <h2 className="text-2xl font-bold text-white mt-3 truncate">{url}</h2>
        <p className="text-slate-400 text-sm mt-1">Generated  • {new Date().toLocaleDateString()}</p>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const config = SECTIONS_CONFIG[section.icon] || { icon: FileText, color: 'blue' };
          const Icon = config.icon;
          const isOpen = expandedSection === section.id;

          return (
            <div 
              key={section.id}
              className={`border transition-all duration-300 rounded-2xl overflow-hidden ${isOpen ? 'bg-slate-800/80 border-blue-500/30 shadow-lg shadow-blue-900/10' : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60'}`}
            >
              <button 
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isOpen ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700/50 text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className={`font-semibold text-lg ${isOpen ? 'text-white' : 'text-slate-300'}`}>
                    {section.title}
                  </h3>
                </div>
                {isOpen ? <ChevronUp className="text-slate-400 w-5 h-5" /> : <ChevronDown className="text-slate-500 w-5 h-5" />}
              </button>
              
              {isOpen && (
                <div className="px-5 pb-6 pl-[4.5rem] animate-slide-down">
                  <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                    <Markdown
                      components={{
                        h1: ({node, ...props}) => <h1 className="text-2xl font-bold text-white mb-4 border-b border-slate-700 pb-2" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-xl font-bold text-white mb-3 mt-5" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-lg font-bold text-blue-300 mt-4 mb-2" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 mb-4 text-slate-300" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-2 mb-4 text-slate-300" {...props} />,
                        li: ({node, ...props}) => <li className="leading-relaxed" {...props} />,
                        p: ({node, ...props}) => <p className="mb-3 leading-relaxed text-slate-300" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />,
                        a: ({node, ...props}) => <a className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-blue-500 pl-4 italic my-4 text-slate-400 bg-slate-800/30 p-2 rounded-r" {...props} />,
                        code: ({node, ...props}) => <code className="bg-slate-900 rounded px-1.5 py-0.5 text-sm font-mono text-blue-300 border border-slate-700" {...props} />,
                      }}
                    >
                      {section.content}
                    </Markdown>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

function App() {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [currentUrl, setCurrentUrl] = useState('');
  const [auditResult, setAuditResult] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (url: string, providedHtml?: string, competitorUrls: string[] = []) => {
    setState(AppState.FETCHING_HTML);
    setCurrentUrl(url);
    setError(null);

    try {
      let htmlContent = providedHtml;
      
      // Fetch main HTML if not provided (paste mode)
      if (!htmlContent) {
        htmlContent = await fetchPageHtml(url);
      }

      // Filter empty strings from competitor URLs
      const validCompetitorUrls = competitorUrls.filter(u => u.trim() !== '');
      const competitorData: { url: string, html: string }[] = [];

      // Fetch competitor HTMLs in parallel
      if (validCompetitorUrls.length > 0) {
        try {
          const promises = validCompetitorUrls.map(async (compUrl) => {
            const html = await fetchPageHtml(compUrl);
            return { url: compUrl, html };
          });
          
          const results = await Promise.all(promises);
          competitorData.push(...results);
        } catch (compError) {
          console.error("Error fetching competitors", compError);
          // If a competitor fails, we continue with the main audit but maybe warn?
          // For now, we will throw to let the user know something went wrong, 
          // or we could catch individual promises to allow partial success.
          // Let's propagate the error to ensure user inputs valid URLs.
          throw compError;
        }
      }

      setState(AppState.ANALYZING);
      
      const analysis = await analyzeSeo(url, htmlContent, competitorData);
      setAuditResult(analysis);
      setState(AppState.SUCCESS);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setState(AppState.IDLE);
    setAuditResult('');
    setCurrentUrl('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-blue-500/30">
      <Header />
      
      <main className="container mx-auto pb-10">
        {state === AppState.IDLE && <EmptyState onAnalyze={handleAnalyze} />}
        
        {(state === AppState.FETCHING_HTML || state === AppState.ANALYZING) && (
          <LoadingState status={state} url={currentUrl} />
        )}

        {state === AppState.SUCCESS && (
          <ResultView data={auditResult} url={currentUrl} onReset={reset} />
        )}

        {state === AppState.ERROR && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-fade-in">
            <Card className="max-w-md w-full border-red-500/20 bg-red-500/5">
              <div className="flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
                <p className="text-slate-400 mb-6">{error}</p>
                <div className="flex flex-col w-full gap-3">
                    <Button onClick={() => handleAnalyze(currentUrl)} variant="secondary">Try Again</Button>
                    <Button onClick={reset} variant="outline">Back to Home</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
      
      <style>{`
        @keyframes progress-indeterminate {
          0% { margin-left: -50%; width: 50%; }
          50% { margin-left: 25%; width: 50%; }
          100% { margin-left: 100%; width: 50%; }
        }
        .animate-progress-indeterminate {
          animation: progress-indeterminate 1.5s ease-in-out infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
        @keyframes slide-down {
          from { opacity: 0; height: 0; }
          to { opacity: 1; height: auto; }
        }
      `}</style>
    </div>
  );
}

export default App;