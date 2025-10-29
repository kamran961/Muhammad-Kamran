import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { initialChecklists } from './constants';
import { ChecklistType, Status, ProjectDetails, UserRole, PpeLogItem, PpeItemKey, PpeStatusValue, ChecklistItemType, ToolLogItem, ToolStatusValue, FirstAidLogItem } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChecklistView from './components/ChecklistView';
import Header from './components/Header';
import ReportModal from './components/ReportModal';

const App: React.FC = () => {
  const [checklists, setChecklists] = useState<ChecklistType[]>(initialChecklists);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string | null>('ppe');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [loadingItems, setLoadingItems] = useState<Set<number>>(new Set());
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(UserRole.INSPECTOR);
  const [projectDetails, setProjectDetails] = useState<ProjectDetails>({
    siteName: 'Downtown Tower Project',
    location: '123 Skyscraper Ave, Metro City',
    subContractor: 'Advanced Steel & Concrete',
    hseRepresentative: 'Jane Doe',
    projectManager: 'John Smith',
  });

  const handleProjectDetailsChange = useCallback((field: keyof ProjectDetails, value: string) => {
    setProjectDetails(prev => ({ ...prev, [field]: value }));
  }, []);
  
  const handleItemStatusChange = useCallback((checklistId: string, itemId: number, newStatus: Status) => {
    setChecklists(prev =>
      prev.map(cl =>
        cl.id === checklistId
          ? {
              ...cl,
              items: (cl.items as ChecklistItemType[]).map(item =>
                item.id === itemId ? { ...item, status: newStatus } : item
              ),
            }
          : cl
      )
    );
  }, []);

  const handleItemNotesChange = useCallback((checklistId: string, itemId: number, notes: string) => {
    setChecklists(prev =>
        prev.map(cl =>
          cl.id === checklistId
            ? {
                ...cl,
                items: (cl.items as ChecklistItemType[]).map(item =>
                  item.id === itemId ? { ...item, notes } : item
                ),
              }
            : cl
        )
      );
  }, []);

  const handleAddItem = useCallback((checklistId: string, itemText: string) => {
    if (!itemText.trim()) return;
    setChecklists(prev =>
        prev.map(cl =>
          cl.id === checklistId
            ? {
                ...cl,
                items: [
                    ...cl.items,
                    {
                        id: Date.now(),
                        text: itemText,
                        status: Status.NOT_VERIFIED,
                        notes: '',
                    },
                ],
              }
            : cl
        )
      );
  }, []);

  const handlePpeLogItemChange = useCallback((checklistId: string, workerId: number, field: keyof PpeLogItem | `ppe.${PpeItemKey}`, value: string | PpeStatusValue) => {
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;

        const newItems = (cl.items as PpeLogItem[]).map(item => {
            if (item.id !== workerId) return item;
            
            if (typeof field === 'string' && field.startsWith('ppe.')) {
                const ppeKey = field.split('.')[1] as PpeItemKey;
                return {
                    ...item,
                    ppe: {
                        ...item.ppe,
                        [ppeKey]: value,
                    }
                }
            } else {
                 return {
                    ...item,
                    [field as keyof PpeLogItem]: value,
                 }
            }
        });

        return { ...cl, items: newItems };
    }));
  }, []);

  const handleAddPpeLogWorker = useCallback((checklistId: string, workerName: string) => {
    if (!workerName.trim()) return;
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;
        
        const newWorker: PpeLogItem = {
            id: Date.now(),
            workerName,
            ppe: {
                helmet: PpeStatusValue.PASS,
                safetyShoes: PpeStatusValue.PASS,
                highVisVest: PpeStatusValue.PASS,
                gloves: PpeStatusValue.PASS,
                eyeProtection: PpeStatusValue.PASS,
                respiratoryProtection: PpeStatusValue.NA,
                fallProtection: PpeStatusValue.NA,
            },
            remarks: '',
            inspectorName: projectDetails.hseRepresentative,
            inspectionDate: new Date().toISOString().split('T')[0],
        };

        return { ...cl, items: [...cl.items, newWorker] };
    }));
  }, [projectDetails.hseRepresentative]);

  const handleToolLogItemChange = useCallback((checklistId: string, toolId: number, field: keyof ToolLogItem, value: string | ToolStatusValue) => {
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;

        const newItems = (cl.items as ToolLogItem[]).map(item => {
            if (item.id !== toolId) return item;
            return { ...item, [field]: value };
        });

        return { ...cl, items: newItems };
    }));
  }, []);

  const handleAddToolLogItem = useCallback((checklistId: string, toolName: string) => {
    if (!toolName.trim()) return;
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;
        
        const lastItemNo = cl.items.length > 0 ? (cl.items[cl.items.length-1] as ToolLogItem).no : 0;

        const newTool: ToolLogItem = {
            id: Date.now(),
            no: lastItemNo + 1,
            toolName,
            serialNo: '',
            type: 'Hand',
            inspectionDate: new Date().toISOString().split('T')[0],
            inspectorName: projectDetails.hseRepresentative,
            status: ToolStatusValue.PASS,
            tagColor: 'Blue',
            nextInspectionDue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
            remarks: '',
        };

        return { ...cl, items: [...cl.items, newTool] };
    }));
  }, [projectDetails.hseRepresentative]);

  const handleFirstAidLogItemChange = useCallback((checklistId: string, itemId: number, field: keyof FirstAidLogItem, value: string | number) => {
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;
        const newItems = (cl.items as FirstAidLogItem[]).map(item => {
            if (item.id !== itemId) return item;
            const updatedValue = field === 'actualQty' ? (parseInt(value as string, 10) || 0) : value;
            return { ...item, [field]: updatedValue };
        });
        return { ...cl, items: newItems };
    }));
  }, []);

  const handleAddFirstAidLogItem = useCallback((checklistId: string, itemName: string) => {
    if (!itemName.trim()) return;
    setChecklists(prev => prev.map(cl => {
        if (cl.id !== checklistId) return cl;
        const lastItemNo = cl.items.length > 0 ? (cl.items[cl.items.length - 1] as FirstAidLogItem).no : 0;
        const newItem: FirstAidLogItem = {
            id: Date.now(),
            no: lastItemNo + 1,
            itemName,
            requiredQty: '1',
            actualQty: 0,
            remarks: '',
        };
        return { ...cl, items: [...cl.items, newItem] };
    }));
  }, []);


  const handleLocateHazard = useCallback(async (checklistId: string, itemId: number, query: string) => {
    if (!query.trim()) return;

    setLoadingItems(prev => new Set(prev).add(itemId));
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        const { latitude, longitude } = position.coords;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `For a construction site safety inspection, provide a more precise location or relevant safety information for the following hazard description: "${query}". Use the provided coordinates for context. Keep the response concise and actionable.`,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude,
                            longitude
                        }
                    }
                }
            },
        });

        const newNote = response.text;

        setChecklists(prev =>
            prev.map(cl =>
                cl.id === checklistId ? {
                    ...cl,
                    items: (cl.items as ChecklistItemType[]).map(item =>
                        item.id === itemId ? { ...item, notes: `${item.notes}\n\n[AI Hazard Info]: ${newNote}`.trim() } : item
                    ),
                } : cl
            )
        );
    } catch (error) {
        console.error("Error with Gemini API or Geolocation:", error);
        alert('Could not retrieve AI-powered location info. Please check permissions and network connection.');
    } finally {
        setLoadingItems(prev => {
            const next = new Set(prev);
            next.delete(itemId);
            return next;
        });
    }
  }, []);


  const handleSubmit = useCallback((checklistId: string) => {
    setChecklists(prev =>
      prev.map(cl =>
        cl.id === checklistId ? { ...cl, submitted: true, approved: undefined, approvalNotes: '', inspectedBy: projectDetails.hseRepresentative } : cl
      )
    );
  }, [projectDetails.hseRepresentative]);

  const handleApprove = useCallback((checklistId: string, notes: string) => {
    setChecklists(prev =>
      prev.map(cl =>
        cl.id === checklistId ? { ...cl, approved: true, approvalNotes: notes, approvedBy: projectDetails.projectManager } : cl
      )
    );
  }, [projectDetails.projectManager]);

  const handleReject = useCallback((checklistId: string) => {
    setChecklists(prev =>
      prev.map(cl =>
        cl.id === checklistId ? { ...cl, submitted: false, approved: false, approvalNotes: '', inspectedBy: undefined, approvedBy: undefined } : cl
      )
    );
  }, []);

  const selectedChecklist = useMemo(() => {
    return checklists.find(cl => cl.id === selectedChecklistId) || null;
  }, [selectedChecklistId, checklists]);

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      <Sidebar
        checklists={checklists}
        selectedChecklistId={selectedChecklistId}
        onSelectChecklist={setSelectedChecklistId}
        projectDetails={projectDetails}
        onProjectDetailsChange={handleProjectDetailsChange}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
            onShowReport={() => setIsReportModalOpen(true)} 
            currentUserRole={currentUserRole}
            onRoleChange={setCurrentUserRole}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          {selectedChecklist ? (
            <ChecklistView
              key={selectedChecklist.id}
              checklist={selectedChecklist}
              onItemStatusChange={handleItemStatusChange}
              onItemNotesChange={handleItemNotesChange}
              onAddItem={handleAddItem}
              onPpeLogItemChange={handlePpeLogItemChange}
              onAddPpeLogWorker={handleAddPpeLogWorker}
              onToolLogItemChange={handleToolLogItemChange}
              onAddToolLogItem={handleAddToolLogItem}
              onFirstAidLogItemChange={handleFirstAidLogItemChange}
              onAddFirstAidLogItem={handleAddFirstAidLogItem}
              onLocateHazard={handleLocateHazard}
              onSubmit={handleSubmit}
              onApprove={handleApprove}
              onReject={handleReject}
              loadingItems={loadingItems}
              currentUserRole={currentUserRole}
            />
          ) : (
            <Dashboard checklists={checklists} />
          )}
        </main>
      </div>
      {isReportModalOpen && (
        <ReportModal
          checklists={checklists}
          projectDetails={projectDetails}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;