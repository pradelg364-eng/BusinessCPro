import React, { useRef, useState } from 'react';
import { useAppStore } from '../store';
import { Edit3, Eye, EyeOff, Plus, Upload, Loader2, FileJson, FileImage, Download } from 'lucide-react';
import { calculateFinancials, calculateQualitativeScores } from '../utils/finance';
import { formatCurrency } from '../utils/format';
import { parseBusinessCaseFromImage } from '../services/ocrService';
import { v4 as uuidv4 } from 'uuid';
import { BusinessCase } from '../types';

interface BusinessCasesListProps {
  onEditCase: (id: string) => void;
  onCreateCase: () => void;
}

export const BusinessCasesList: React.FC<BusinessCasesListProps> = ({ onEditCase, onCreateCase }) => {
  const { businessCases, updateBusinessCase, addBusinessCase, portfolios, activePortfolioId, globalSettings } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activePortfolio = portfolios.find(p => p.id === activePortfolioId);
  
  if (!activePortfolio) return <div className="p-8 text-slate-500">No portfolio selected.</div>;

  const portfolioCases = businessCases.filter(bc => bc.portfolioId === activePortfolioId);

  const handleExport = () => {
    const dataStr = JSON.stringify(portfolioCases, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${activePortfolio.name.replace(/\s+/g, '_')}_Business_Cases.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      if (file.type === 'application/json') {
        const text = await file.text();
        const data = JSON.parse(text);
        
        // Handle single case or array of cases
        const casesToLoad = Array.isArray(data) ? data : [data];
        
        casesToLoad.forEach((bc: any) => {
          const newCase: BusinessCase = {
            ...bc,
            id: uuidv4(),
            portfolioId: activePortfolioId!,
            version: 1,
            lastModified: new Date().toISOString(),
            visibility: bc.visibility || 'SHOW',
            qualitativeAssessment: bc.qualitativeAssessment || {
              strategicFit: { alignment: 0.5, impact: 0.5, proprietaryFunction: 0.5, platformForGrowth: 0.5, durability: 0.5, synergies: 0.5, marketDefinition: 0.5, regulatoryImpact: 0.5, timeToMarketUrgency: 0.5 },
              commercialSuccess: { marketNeed: 0.5, marketMaturity: 0.5, competitivePositioning: 0.5, salesForceCapabilities: 0.5, marketKnowledge: 0.5 },
              technicalSuccess: { technologyGap: 0.5, technologyReadiness: 0.5, projectComplexity: 0.5, capabilitiesExistence: 0.5 },
            }
          };
          addBusinessCase(newCase);
        });
        alert(`Successfully loaded ${casesToLoad.length} business case(s).`);
      } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64 = event.target?.result as string;
          try {
            const extractedData = await parseBusinessCaseFromImage(base64, file.type);
            const newCase: BusinessCase = {
              id: uuidv4(),
              portfolioId: activePortfolioId!,
              name: extractedData.name || 'Extracted Case',
              description: extractedData.description || 'Imported via OCR',
              businessUnit: extractedData.businessUnit || '',
              marketSegment: extractedData.marketSegment || '',
              classification: (extractedData.classification as any) || 'Derivative',
              marketConfidenceIndex: extractedData.marketConfidenceIndex || 5,
              financialData: extractedData.financialData || [],
              qualitativeAssessment: {
                strategicFit: { alignment: 0.5, impact: 0.5, proprietaryFunction: 0.5, platformForGrowth: 0.5, durability: 0.5, synergies: 0.5, marketDefinition: 0.5, regulatoryImpact: 0.5, timeToMarketUrgency: 0.5 },
                commercialSuccess: { marketNeed: 0.5, marketMaturity: 0.5, competitivePositioning: 0.5, salesForceCapabilities: 0.5, marketKnowledge: 0.5 },
                technicalSuccess: { technologyGap: 0.5, technologyReadiness: 0.5, projectComplexity: 0.5, capabilitiesExistence: 0.5 },
              },
              version: 1,
              lastModified: new Date().toISOString(),
              author: 'OCR Import',
              visibility: 'SHOW',
            };
            addBusinessCase(newCase);
            alert('Successfully extracted business case data from image.');
          } catch (err) {
            console.error(err);
            alert('Failed to extract data from image. Please ensure the image is clear and contains financial data.');
          } finally {
            setIsLoading(false);
          }
        };
        reader.readAsDataURL(file);
        return; // reader.onload will handle setIsLoading(false)
      } else {
        alert('Unsupported file type. Please upload a JSON file or an image.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to load file. Please check the format.');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Business Cases</h2>
          <p className="text-slate-500 mt-1">Manage projects in <strong>{activePortfolio.name}</strong></p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".json,image/*"
          />
          <button
            onClick={handleExport}
            disabled={portfolioCases.length === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Load Case
          </button>
          <button
            onClick={onCreateCase}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> New Case
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">Project Name</th>
              <th className="px-6 py-4 font-medium">Classification</th>
              <th className="px-6 py-4 font-medium">BU</th>
              <th className="px-6 py-4 font-medium text-right">NPV</th>
              <th className="px-6 py-4 font-medium text-right">Feasibility</th>
              <th className="px-6 py-4 font-medium text-center">Visibility</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {portfolioCases.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                  No business cases found in this portfolio. Create one to get started.
                </td>
              </tr>
            ) : (
              portfolioCases.map((bc) => {
                const { npv } = calculateFinancials(bc.financialData, bc.classification, activePortfolio.taxRate, globalSettings);
                const { feasibilityScore } = calculateQualitativeScores(bc.qualitativeAssessment);

                return (
                  <tr key={bc.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {bc.name || 'Untitled'}
                      <div className="text-xs text-slate-400 font-normal font-mono mt-0.5">v{bc.version}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        bc.classification === 'Platform' ? 'bg-purple-100 text-purple-800' :
                        bc.classification === 'Derivative' ? 'bg-blue-100 text-blue-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {bc.classification}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{bc.businessUnit || '-'}</td>
                    <td className={`px-6 py-4 text-right font-mono font-medium ${npv < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                      {formatCurrency(npv, globalSettings)}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-600">
                      {(feasibilityScore * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => updateBusinessCase(bc.id, { visibility: bc.visibility === 'SHOW' ? 'HIDE' : 'SHOW' })}
                        className={`p-1.5 rounded-md transition-colors ${bc.visibility === 'SHOW' ? 'text-indigo-600 hover:bg-indigo-50' : 'text-slate-400 hover:bg-slate-100'}`}
                      >
                        {bc.visibility === 'SHOW' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onEditCase(bc.id)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
