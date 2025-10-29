import React, { useState, useMemo } from 'react';
import { ChecklistType, Status, UserRole, ChecklistItemType, PpeLogItem, PpeItemKey, PpeStatusValue, ToolLogItem, ToolStatusValue, FirstAidLogItem } from '../types';
import ChecklistItem from './ChecklistItem';
import { CrossIcon } from './Icons';

interface ChecklistViewProps {
  checklist: ChecklistType;
  loadingItems: Set<number>;
  currentUserRole: UserRole;
  onItemStatusChange: (checklistId: string, itemId: number, newStatus: Status) => void;
  onItemNotesChange: (checklistId: string, itemId: number, notes: string) => void;
  onAddItem: (checklistId: string, itemText: string) => void;
  onPpeLogItemChange: (checklistId: string, workerId: number, field: keyof PpeLogItem | `ppe.${PpeItemKey}`, value: string | PpeStatusValue) => void;
  onAddPpeLogWorker: (checklistId: string, workerName: string) => void;
  onToolLogItemChange: (checklistId: string, toolId: number, field: keyof ToolLogItem, value: string | ToolStatusValue) => void;
  onAddToolLogItem: (checklistId: string, toolName: string) => void;
  onFirstAidLogItemChange: (checklistId: string, itemId: number, field: keyof FirstAidLogItem, value: string | number) => void;
  onAddFirstAidLogItem: (checklistId: string, itemName: string) => void;
  onLocateHazard: (checklistId: string, itemId: number, query: string) => void;
  onSubmit: (checklistId: string) => void;
  onApprove: (checklistId: string, notes: string) => void;
  onReject: (checklistId: string) => void;
}

const ppeHeaders: { key: PpeItemKey, label: string }[] = [
    { key: 'helmet', label: 'Helmet' },
    { key: 'safetyShoes', label: 'Safety Shoes' },
    { key: 'highVisVest', label: 'High-Vis Vest' },
    { key: 'gloves', label: 'Gloves' },
    { key: 'eyeProtection', label: 'Eye Protection' },
    { key: 'respiratoryProtection', label: 'Respiratory' },
    { key: 'fallProtection', label: 'Fall Protection' },
];

const PpeStatusCell: React.FC<{
  status: PpeStatusValue;
  onChange: (newStatus: PpeStatusValue) => void;
  disabled: boolean;
}> = ({ status, onChange, disabled }) => {
    const getStatusStyle = () => {
        switch (status) {
            case PpeStatusValue.PASS: return 'bg-green-100 text-green-800';
            case PpeStatusValue.FAIL: return 'bg-red-100 text-red-800';
            case PpeStatusValue.NA: return 'bg-yellow-100 text-yellow-800';
        }
    };
    
    const handleClick = () => {
        if (disabled) return;
        const nextStatus = status === PpeStatusValue.PASS ? PpeStatusValue.FAIL : status === PpeStatusValue.FAIL ? PpeStatusValue.NA : PpeStatusValue.PASS;
        onChange(nextStatus);
    };

    return (
        <td className="p-0 border-t border-slate-200">
            <div
                className={`h-full w-full p-2 text-center font-semibold ${getStatusStyle()} ${!disabled ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''}`}
                onClick={handleClick}
            >
                {status}
            </div>
        </td>
    );
};

const ToolStatusCell: React.FC<{
    status: ToolStatusValue;
    onChange: (newStatus: ToolStatusValue) => void;
    disabled: boolean;
  }> = ({ status, onChange, disabled }) => {
      const getStatusStyle = () => {
          switch (status) {
              case ToolStatusValue.PASS: return 'bg-green-100 text-green-800';
              case ToolStatusValue.FAIL: return 'bg-red-100 text-red-800';
          }
      };
      
      const handleClick = () => {
          if (disabled) return;
          const nextStatus = status === ToolStatusValue.PASS ? ToolStatusValue.FAIL : ToolStatusValue.PASS;
          onChange(nextStatus);
      };
  
      return (
          <td className="p-0 border-t border-slate-200">
              <div
                  className={`h-full w-full p-2 text-center font-semibold ${getStatusStyle()} ${!disabled ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''}`}
                  onClick={handleClick}
              >
                  {status}
              </div>
          </td>
      );
  };

const ApprovalModal: React.FC<{
  onClose: () => void;
  onConfirm: (notes: string) => void;
}> = ({ onClose, onConfirm }) => {
    const [notes, setNotes] = useState('');
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md">
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-xl font-bold">Approve Checklist</h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100">
                        <CrossIcon className="h-5 w-5 text-slate-600" />
                    </button>
                </div>
                <div className="p-6">
                    <label htmlFor="approvalNotes" className="block text-sm font-medium text-slate-700 mb-2">
                        Approval Evidence / Notes (Optional)
                    </label>
                    <textarea
                        id="approvalNotes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full p-2 border rounded-md text-sm"
                        rows={4}
                        placeholder="e.g., 'Site visit conducted on 08/15. All points verified.'"
                    />
                </div>
                <div className="p-4 border-t flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(notes)}
                        className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-sm hover:bg-green-700"
                    >
                        Confirm Approval
                    </button>
                </div>
            </div>
        </div>
    );
};


const AddItemForm: React.FC<{ onAdd: (text: string) => void; formType: 'item' | 'worker' | 'tool' | 'first_aid' }> = ({ onAdd, formType }) => {
    const [text, setText] = useState('');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onAdd(text);
      setText('');
    };
  
    const getPlaceholder = () => {
        if (formType === 'worker') return "Enter new worker name...";
        if (formType === 'tool') return "Enter new tool/equipment name...";
        if (formType === 'first_aid') return "Enter new first aid item name...";
        return "Enter new item description...";
    }
    const getTitle = () => {
        if (formType === 'worker') return "Add New Worker";
        if (formType === 'tool') return "Add New Tool/Equipment";
        if (formType === 'first_aid') return "Add New First Aid Item";
        return "Add New Checklist Item";
    }

    return (
      <div className="mt-8 p-4 bg-slate-100 rounded-lg">
        <h4 className="font-semibold mb-2 text-slate-700">{getTitle()}</h4>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={getPlaceholder()}
            className="flex-grow p-2 border rounded-md"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Add
          </button>
        </form>
      </div>
    );
};


const ChecklistView: React.FC<ChecklistViewProps> = ({
  checklist,
  loadingItems,
  currentUserRole,
  onItemStatusChange,
  onItemNotesChange,
  onAddItem,
  onPpeLogItemChange,
  onAddPpeLogWorker,
  onToolLogItemChange,
  onAddToolLogItem,
  onFirstAidLogItemChange,
  onAddFirstAidLogItem,
  onLocateHazard,
  onSubmit,
  onApprove,
  onReject,
}) => {
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isReadOnly = checklist.submitted || currentUserRole === UserRole.SUPERVISOR;
  const canSubmit = currentUserRole === UserRole.INSPECTOR && !checklist.submitted;
  const canApproveOrReject = currentUserRole === UserRole.SUPERVISOR && checklist.submitted && checklist.approved === undefined;
  
  const isPpeLog = checklist.id === 'ppe';
  const isToolLog = checklist.id === 'tools';
  const isFirstAidLog = checklist.id === 'first_aid';

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return checklist.items;
    }
    const lowercasedQuery = searchQuery.toLowerCase();

    return checklist.items.filter(item => {
      if ('workerName' in item) { // PpeLogItem
        return (
          item.workerName.toLowerCase().includes(lowercasedQuery) ||
          item.remarks.toLowerCase().includes(lowercasedQuery)
        );
      } else if ('toolName' in item) { // ToolLogItem
        return (
            item.toolName.toLowerCase().includes(lowercasedQuery) ||
            item.serialNo.toLowerCase().includes(lowercasedQuery) ||
            item.type.toLowerCase().includes(lowercasedQuery) ||
            item.remarks.toLowerCase().includes(lowercasedQuery)
        );
      } else if ('itemName' in item) { // FirstAidLogItem
        return (
            item.itemName.toLowerCase().includes(lowercasedQuery) ||
            item.remarks.toLowerCase().includes(lowercasedQuery)
        );
      }
      else if ('text' in item) { // ChecklistItemType
        return item.text.toLowerCase().includes(lowercasedQuery);
      }
      return false;
    });
  }, [checklist.items, searchQuery]);

  const getBanner = () => {
    if (checklist.approved) {
      return <div className="p-4 mb-6 bg-green-100 text-green-800 rounded-lg">
        <p className="font-bold">This checklist was approved by {checklist.approvedBy || 'a supervisor'}.</p>
        {checklist.approvalNotes && <p className="text-sm mt-1">Notes: <em>{checklist.approvalNotes}</em></p>}
        </div>
    }
    if (checklist.approved === false) {
      return <div className="p-4 mb-6 bg-red-100 text-red-800 rounded-lg">This checklist was rejected and requires re-inspection by an Inspector.</div>
    }
    if (checklist.submitted) {
      const message = currentUserRole === UserRole.SUPERVISOR 
        ? 'This checklist is submitted and pending your approval.' 
        : `This checklist was submitted by ${checklist.inspectedBy || 'an inspector'} and is pending approval.`;
      return <div className="p-4 mb-6 bg-yellow-100 text-yellow-800 rounded-lg">{message}</div>
    }
    return null;
  }
  
  const handleApproveClick = (notes: string) => {
    onApprove(checklist.id, notes);
    setIsApprovalModalOpen(false);
  }

  const handlePpeInputChange = (id: number, field: keyof PpeLogItem, value: string) => {
    onPpeLogItemChange(checklist.id, id, field, value);
  };

  const handleToolInputChange = (id: number, field: keyof ToolLogItem, value: string) => {
    onToolLogItemChange(checklist.id, id, field, value);
  };
  
  return (
    <div className="max-w-7xl mx-auto">
      {isApprovalModalOpen && <ApprovalModal onClose={() => setIsApprovalModalOpen(false)} onConfirm={handleApproveClick} />}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          {checklist.icon}
          {checklist.title}
        </h2>
      </div>
        
      <div className="mb-6 relative">
          <input
              type="text"
              placeholder="Search items by keyword, name, or remarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3 pl-10 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
          />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
      </div>

      {getBanner()}
      
      {isPpeLog ? (
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-100">
                    <tr className="text-left text-slate-600">
                        <th className="p-2 border">Worker Name/ID</th>
                        {ppeHeaders.map(h => <th key={h.key} className="p-2 border text-center">{h.label}</th>)}
                        <th className="p-2 border">Remarks</th>
                        <th className="p-2 border">Inspector Name</th>
                        <th className="p-2 border">Inspection Date</th>
                    </tr>
                </thead>
                <tbody>
                    {(filteredItems as PpeLogItem[]).map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                           <td className="p-1 border"><input type="text" value={item.workerName} disabled={isReadOnly} onChange={(e) => handlePpeInputChange(item.id, 'workerName', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           {ppeHeaders.map(header => (
                               <PpeStatusCell 
                                   key={header.key}
                                   status={item.ppe[header.key]}
                                   disabled={isReadOnly}
                                   onChange={(newStatus) => onPpeLogItemChange(checklist.id, item.id, `ppe.${header.key}`, newStatus)}
                               />
                           ))}
                           <td className="p-1 border"><input type="text" value={item.remarks} disabled={isReadOnly} onChange={(e) => handlePpeInputChange(item.id, 'remarks', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="text" value={item.inspectorName} disabled={isReadOnly} onChange={(e) => handlePpeInputChange(item.id, 'inspectorName', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="date" value={item.inspectionDate} disabled={isReadOnly} onChange={(e) => handlePpeInputChange(item.id, 'inspectionDate', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
             {filteredItems.length === 0 && (
                <div className="text-center p-8 text-slate-500">
                    <h4 className="font-semibold text-lg">No Results Found</h4>
                    <p>Try adjusting your search query.</p>
                </div>
            )}
        </div>
      ) : isToolLog ? (
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-100">
                    <tr className="text-left text-slate-600">
                        <th className="p-2 border">No.</th>
                        <th className="p-2 border">Tool/Equipment</th>
                        <th className="p-2 border">Serial No./ID</th>
                        <th className="p-2 border">Type</th>
                        <th className="p-2 border">Inspection Date</th>
                        <th className="p-2 border">Inspector Name</th>
                        <th className="p-2 border text-center">Status</th>
                        <th className="p-2 border">Tag Color</th>
                        <th className="p-2 border">Next Inspection Due</th>
                        <th className="p-2 border">Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    {(filteredItems as ToolLogItem[]).map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                           <td className="p-1 border text-center">{item.no}</td>
                           <td className="p-1 border"><input type="text" value={item.toolName} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'toolName', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="text" value={item.serialNo} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'serialNo', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="text" value={item.type} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'type', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="date" value={item.inspectionDate} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'inspectionDate', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="text" value={item.inspectorName} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'inspectorName', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <ToolStatusCell status={item.status} disabled={isReadOnly} onChange={(newStatus) => onToolLogItemChange(checklist.id, item.id, 'status', newStatus)} />
                           <td className="p-1 border"><input type="text" value={item.tagColor} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'tagColor', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="date" value={item.nextInspectionDue} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'nextInspectionDue', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                           <td className="p-1 border"><input type="text" value={item.remarks} disabled={isReadOnly} onChange={(e) => handleToolInputChange(item.id, 'remarks', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
             {filteredItems.length === 0 && (
                <div className="text-center p-8 text-slate-500">
                    <h4 className="font-semibold text-lg">No Results Found</h4>
                    <p>Try adjusting your search query.</p>
                </div>
            )}
        </div>
      ) : isFirstAidLog ? (
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-100">
                    <tr className="text-left text-slate-600">
                        <th className="p-2 border">No.</th>
                        <th className="p-2 border">Item Name</th>
                        <th className="p-2 border">Required Qty</th>
                        <th className="p-2 border">Actual Qty</th>
                        <th className="p-2 border">Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    {(filteredItems as FirstAidLogItem[]).map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                           <td className="p-1 border text-center">{item.no}</td>
                           <td className="p-2 border">{item.itemName}</td>
                           <td className="p-2 border text-center">{item.requiredQty}</td>
                           <td className="p-1 border"><input type="number" value={item.actualQty} disabled={isReadOnly} onChange={(e) => onFirstAidLogItemChange(checklist.id, item.id, 'actualQty', e.target.value)} className="w-20 p-1 bg-transparent disabled:bg-slate-100 rounded-sm text-center" /></td>
                           <td className="p-1 border"><input type="text" value={item.remarks} disabled={isReadOnly} onChange={(e) => onFirstAidLogItemChange(checklist.id, item.id, 'remarks', e.target.value)} className="w-full p-1 bg-transparent disabled:bg-slate-100 rounded-sm" /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {filteredItems.length === 0 && (
                <div className="text-center p-8 text-slate-500">
                    <h4 className="font-semibold text-lg">No Results Found</h4>
                    <p>Try adjusting your search query.</p>
                </div>
            )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="divide-y divide-slate-200">
            {(filteredItems as ChecklistItemType[]).map((item, index) => (
              <ChecklistItem
                key={item.id}
                item={item}
                index={index}
                onStatusChange={(newStatus) => onItemStatusChange(checklist.id, item.id, newStatus)}
                onNotesChange={(notes) => onItemNotesChange(checklist.id, item.id, notes)}
                onLocateHazard={(query) => onLocateHazard(checklist.id, item.id, query)}
                disabled={isReadOnly}
                isLoading={loadingItems.has(item.id)}
                showAiSuggestionButton={checklist.id === 'work_area'}
              />
            ))}
             {filteredItems.length === 0 && (
                <div className="text-center p-8 text-slate-500">
                    <h4 className="font-semibold text-lg">No Results Found</h4>
                    <p>Try adjusting your search query.</p>
                </div>
            )}
          </div>
        </div>
      )}
      
      {canSubmit && <AddItemForm onAdd={
        isPpeLog ? (text) => onAddPpeLogWorker(checklist.id, text) : 
        isToolLog ? (text) => onAddToolLogItem(checklist.id, text) :
        isFirstAidLog ? (text) => onAddFirstAidLogItem(checklist.id, text) :
        (text) => onAddItem(checklist.id, text)
      } formType={ isPpeLog ? 'worker' : isToolLog ? 'tool' : isFirstAidLog ? 'first_aid' : 'item'} />}

      <div className="mt-8 flex justify-end gap-4">
        {canSubmit && (
          <button
            onClick={() => onSubmit(checklist.id)}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:scale-105"
          >
            Submit for Review
          </button>
        )}
        {canApproveOrReject && (
          <>
            <button
              onClick={() => onReject(checklist.id)}
              className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-transform transform hover:scale-105"
            >
              Request Re-inspection
            </button>
            <button
              onClick={() => setIsApprovalModalOpen(true)}
              className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform transform hover:scale-105"
            >
              Approve Checklist
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ChecklistView;