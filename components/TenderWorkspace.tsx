import React, { useState } from 'react';
import { Tender, ChecklistItem, EvaluationResult, Priority } from '../types';
import { generateChecklistFromText, evaluateProposalSection, draftProposalSection } from '../services/geminiService';
import { CheckSquare, FileText, BarChart3, Wand2, ArrowLeft, Loader2, AlertCircle, CheckCircle2, ChevronRight, Save, Layout, ListTodo, FileEdit, Download, Copy, RefreshCw } from 'lucide-react';

interface TenderWorkspaceProps {
  tender: Tender;
  onBack: () => void;
}

enum Tab {
  CHECKLIST = 'Checklist',
  DRAFTER = 'Drafter',
  EVALUATOR = 'Evaluator'
}

export const TenderWorkspace: React.FC<TenderWorkspaceProps> = ({ tender, onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CHECKLIST);

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC]">
      {/* Workspace Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm backdrop-blur-sm bg-white/90 supports-[backdrop-filter]:bg-white/80">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onBack} 
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-700"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
               <span className="font-medium">Tenders</span>
               <ChevronRight size={12} />
               <span className="uppercase tracking-wide font-mono text-[10px]">{tender.id}</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">{tender.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium border border-slate-200">
              Deadline: <span className="text-slate-900">{tender.deadline}</span>
            </span>
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium shadow-sm transition-colors ring-1 ring-slate-900 ring-offset-2">
                <Save size={16} />
                <span>Save Progress</span>
            </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-6 border-b border-slate-200 bg-white">
        <div className="flex space-x-8">
          {[
              { id: Tab.CHECKLIST, icon: <ListTodo size={18} /> },
              { id: Tab.DRAFTER, icon: <FileEdit size={18} /> },
              { id: Tab.EVALUATOR, icon: <BarChart3 size={18} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.icon}
              {tab.id}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto w-full">
        {activeTab === Tab.CHECKLIST && <ChecklistManager tender={tender} />}
        {activeTab === Tab.DRAFTER && <ContentDrafter tender={tender} />}
        {activeTab === Tab.EVALUATOR && <DocumentEvaluator />}
      </div>
    </div>
  );
};

// --- Sub-components ---

const ChecklistManager: React.FC<{ tender: Tender }> = ({ tender }) => {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [rawText, setRawText] = useState(tender.description || '');

  const handleGenerate = async () => {
    if (!rawText) return;
    setLoading(true);
    try {
      const items = await generateChecklistFromText(rawText);
      setChecklist(items);
    } catch (e) {
      alert("Failed to generate checklist. Check API Key.");
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (id: string) => {
    setChecklist(prev => prev.map(i => i.id === id ? { ...i, completed: !i.completed } : i));
  };

  return (
    <div className="flex h-full">
      {/* Sidebar Source */}
      <div className="w-[400px] border-r border-slate-200 bg-white flex flex-col z-10 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2 text-sm">
                <FileText size={16} className="text-slate-500"/> Reference Document
            </h3>
        </div>
        <div className="flex-1 p-0 relative">
            <textarea
                className="w-full h-full p-6 bg-transparent text-sm text-slate-700 leading-relaxed focus:bg-slate-50 outline-none resize-none transition-all placeholder:text-slate-400 font-mono"
                placeholder="Paste raw tender requirements here..."
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
            />
             <button
                onClick={handleGenerate}
                disabled={loading || !rawText}
                className="absolute bottom-6 right-6 left-6 bg-slate-900 hover:bg-slate-800 text-white py-3 px-4 rounded-lg text-sm font-medium flex justify-center items-center transition-all disabled:opacity-50 disabled:translate-y-2 shadow-lg shadow-slate-900/20"
            >
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : <Wand2 className="mr-2" size={16} />}
                Extract Compliance Tasks
            </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-slate-50/50 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-end mb-6">
            <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Compliance Matrix</h3>
                <p className="text-sm text-slate-500 mt-1">Generated Action Plan</p>
            </div>
            {checklist.length > 0 && (
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                    <span className="text-xs font-semibold text-slate-700">{Math.round((checklist.filter(i => i.completed).length / checklist.length) * 100)}% Complete</span>
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                            style={{ width: `${(checklist.filter(i => i.completed).length / checklist.length) * 100}%` }}
                        ></div>
                    </div>
                </div>
            )}
          </div>
          
          {checklist.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-slate-400 p-16 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                  <CheckSquare size={32} className="text-indigo-600 opacity-50" />
              </div>
              <p className="font-medium text-slate-600">No tasks generated yet</p>
              <p className="text-sm mt-1">Paste your tender document on the left and click "Extract"</p>
            </div>
          ) : (
            <div className="space-y-3">
              {checklist.map((item) => (
                <div 
                  key={item.id} 
                  className={`p-4 flex items-start group transition-all rounded-xl border bg-white shadow-sm hover:shadow-md hover:border-indigo-100 ${item.completed ? 'opacity-60 border-transparent bg-slate-50 shadow-none' : 'border-slate-200'}`}
                >
                  <div className="pt-0.5">
                      <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleItem(item.id)}
                          className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-all"
                      />
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex justify-between items-start">
                      <p className={`text-sm font-medium transition-all ${item.completed ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-900'}`}>
                        {item.task}
                      </p>
                      <Badge priority={item.priority} />
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
                        <Layout size={10}/> {item.category}
                      </span>
                      <span className="text-slate-400">Due {item.dueDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ContentDrafter: React.FC<{ tender: Tender }> = ({ tender }) => {
  const [topic, setTopic] = useState('');
  const [context, setContext] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDraft = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const text = await draftProposalSection(topic, context);
      setDraft(text);
    } catch (e) {
      alert("Error drafting content.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full">
        {/* Assistant Panel */}
        <div className="w-[360px] bg-white border-r border-slate-200 p-6 flex flex-col z-10">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-sm uppercase tracking-wide">
                <Wand2 size={16} className="text-indigo-600" />
                Drafting Assistant
            </h3>
            
            <div className="space-y-6 flex-1">
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Section Topic</label>
                    <input
                        type="text"
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                        placeholder="e.g. Executive Summary"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Context & Key Points</label>
                    <textarea
                        className="w-full h-48 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-slate-400 leading-relaxed"
                        placeholder="- Emphasize our 99.9% SLA&#10;- Mention ISO certification&#10;- Reference similar projects"
                        value={context}
                        onChange={(e) => setContext(e.target.value)}
                    />
                </div>

                <button
                    onClick={handleDraft}
                    disabled={loading || !topic}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-lg font-medium flex justify-center items-center transition-colors disabled:opacity-50 shadow-md shadow-indigo-600/20"
                >
                    {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : "Generate Draft"}
                </button>
            </div>
            
            <div className="pt-6 border-t border-slate-100 text-xs text-slate-400 text-center">
                AI can make mistakes. Review generated content.
            </div>
        </div>

        {/* Document View */}
        <div className="flex-1 bg-slate-100 p-8 overflow-y-auto flex justify-center">
            <div className="w-full max-w-[850px] min-h-[1100px] bg-white shadow-2xl shadow-slate-200 rounded-sm p-[96px] relative animate-in fade-in zoom-in-95 duration-300 border border-slate-200/60">
                {draft ? (
                    <div className="relative group h-full">
                        <textarea
                            className="w-full h-full text-slate-800 text-[11pt] leading-[1.6] resize-none outline-none font-serif placeholder:font-sans bg-transparent"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            spellCheck={false}
                        />
                        <div className="absolute -right-16 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                            <button className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 rounded shadow-sm" title="Copy">
                                <Copy size={16}/>
                            </button>
                            <button className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 rounded shadow-sm" title="Regenerate">
                                <RefreshCw size={16}/>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300 select-none">
                        <FileEdit size={64} className="mb-6 opacity-20" />
                        <p className="font-medium text-slate-400">Ready to write</p>
                        <p className="text-sm mt-2 max-w-xs text-center">Configure the parameters on the left to generate your proposal draft.</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

const DocumentEvaluator: React.FC = () => {
  const [content, setContent] = useState('');
  const [criteriaName, setCriteriaName] = useState('');
  const [criteriaDesc, setCriteriaDesc] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEvaluate = async () => {
    if (!content || !criteriaName) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await evaluateProposalSection(content, criteriaName, criteriaDesc);
      setResult(res);
    } catch (e) {
      alert("Evaluation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-full">
        {/* Left Input Pane */}
      <div className="border-r border-slate-200 bg-white p-8 flex flex-col overflow-y-auto">
        <div className="space-y-8 max-w-2xl mx-auto w-full">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-1">
                Evaluate Compliance
            </h3>
            <p className="text-sm text-slate-500">Check your proposal against RFP requirements.</p>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Criteria / Requirement Name</label>
              <input
                type="text"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                placeholder="e.g. Technical Methodology Section 3.1"
                value={criteriaName}
                onChange={(e) => setCriteriaName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">RFP Requirement Description</label>
              <textarea
                className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none resize-none transition-all placeholder:text-slate-400"
                placeholder="Paste the specific requirement text from the tender document..."
                value={criteriaDesc}
                onChange={(e) => setCriteriaDesc(e.target.value)}
              />
            </div>
            <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Your Proposal Content</label>
                <textarea
                    className="w-full h-64 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-mono text-xs"
                    placeholder="Paste the section you wrote..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
            </div>
          </div>
          
          <button
            onClick={handleEvaluate}
            disabled={loading || !content || !criteriaName}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-lg font-medium flex justify-center items-center transition-colors disabled:opacity-50 shadow-md shadow-emerald-600/20"
          >
            {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : "Run Compliance Check"}
          </button>
        </div>
      </div>

      {/* Right Result Pane */}
      <div className="bg-slate-50/50 p-8 overflow-y-auto">
        {result ? (
          <div className="bg-white max-w-2xl mx-auto rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
             {/* Report Header */}
             <div className="bg-slate-50 border-b border-slate-100 p-8 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">Assessment Report</h3>
                    <p className="text-sm text-slate-500 mt-1">{new Date().toLocaleDateString()}</p>
                </div>
                <div className="text-right relative z-10">
                    <div className="text-5xl font-black text-slate-900 tracking-tighter">{result.score}<span className="text-xl text-slate-400 font-medium align-top ml-1">/100</span></div>
                </div>
                {/* Background Decoration */}
                <div className={`absolute top-0 right-0 h-full w-2 bg-gradient-to-b ${result.score > 70 ? 'from-emerald-400 to-emerald-600' : 'from-amber-400 to-amber-600'}`}></div>
             </div>

            <div className="p-8 space-y-8">
                {/* Status Badge */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-sm font-medium text-slate-600">Compliance Status</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
                        result.complianceStatus === 'Compliant' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        result.complianceStatus === 'Non-Compliant' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                        {result.complianceStatus}
                    </span>
                </div>

              <FeedbackSection title="Strengths Identified" items={result.strengths} icon={<CheckCircle2 className="text-emerald-500" size={20} />} />
              <FeedbackSection title="Gaps & Risks" items={result.weaknesses} icon={<AlertCircle className="text-rose-500" size={20} />} />
              
              <div className="bg-indigo-50/50 p-6 rounded-lg border border-indigo-100/50">
                <h4 className="text-sm font-bold text-indigo-900 mb-2 uppercase tracking-wide">AI Recommendation</h4>
                <p className="text-sm text-indigo-900/80 leading-relaxed">{result.recommendation}</p>
              </div>

              {result.missingEvidence && result.missingEvidence.length > 0 && (
                <div className="bg-amber-50/50 p-6 rounded-lg border border-amber-100/50">
                  <h4 className="text-sm font-bold text-amber-900 mb-2 uppercase tracking-wide">Missing Documentation</h4>
                  <ul className="list-disc pl-4 text-sm text-amber-900/80 space-y-1">
                    {result.missingEvidence.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              )}
            </div>
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end gap-2">
                <button className="text-xs font-medium text-slate-500 hover:text-slate-800 px-3 py-2 flex items-center gap-2">
                    <Copy size={14} /> Copy Report
                </button>
                <button className="text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded flex items-center gap-2 transition-colors">
                    <Download size={14} /> Export PDF
                </button>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.06)] mb-6 animate-pulse">
                <BarChart3 size={40} className="text-slate-300" />
            </div>
            <p className="text-center font-medium text-slate-600 text-lg">Waiting for Input</p>
            <p className="text-center text-sm text-slate-400 max-w-xs mt-2 leading-relaxed">Fill in the criteria and proposal text on the left to generate a comprehensive compliance report.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const FeedbackSection = ({ title, items, icon }: { title: string, items: string[], icon: React.ReactNode }) => (
  <div>
    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
      {icon} {title}
    </h4>
    <ul className="space-y-3">
      {items.map((item, idx) => (
        <li key={idx} className="text-sm text-slate-600 pl-7 relative leading-relaxed">
          <span className="absolute left-2 top-2.5 w-1.5 h-1.5 rounded-full bg-slate-200"></span>
          {item}
        </li>
      ))}
    </ul>
  </div>
);

const Badge = ({ priority }: { priority: string }) => {
    const styles = {
        [Priority.HIGH]: 'bg-rose-50 text-rose-700 border-rose-100 ring-rose-500/10',
        [Priority.MEDIUM]: 'bg-amber-50 text-amber-700 border-amber-100 ring-amber-500/10',
        [Priority.LOW]: 'bg-blue-50 text-blue-700 border-blue-100 ring-blue-500/10',
    };
    return (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wide ring-1 ${styles[priority as Priority] || styles[Priority.LOW]}`}>
            {priority}
        </span>
    );
};
