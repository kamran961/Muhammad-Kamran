import React, { useState } from 'react';
import { ChecklistItemType, Status } from '../types';
import StatusBadge from './StatusBadge';
import { CheckIcon, CrossIcon, EditIcon, PendingIcon, RefreshIcon, SparklesIcon } from './Icons';

interface ChecklistItemProps {
  item: ChecklistItemType;
  index: number;
  onStatusChange: (newStatus: Status) => void;
  onNotesChange: (notes: string) => void;
  onLocateHazard: (query: string) => void;
  disabled: boolean;
  isLoading: boolean;
  showAiSuggestionButton?: boolean;
}

const ActionButton: React.FC<{
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    className: string;
    disabled?: boolean;
}> = ({ icon, label, onClick, className, disabled }) => (
    <button
        onClick={onClick}
        title={label}
        disabled={disabled}
        className={`p-2 rounded-full transition-colors ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-100'}`}
    >
        {icon}
    </button>
);


const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, index, onStatusChange, onNotesChange, onLocateHazard, disabled, isLoading, showAiSuggestionButton }) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState(item.notes);

  const handleNoteSave = () => {
    onNotesChange(notes);
    setIsEditingNotes(false);
  };
  
  const handleLocateClick = () => {
    const query = prompt('Describe the location of the hazard (e.g., "near the west gate crane"):');
    if (query) {
      onLocateHazard(query);
    }
  };

  return (
    <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <span className="text-sm font-bold text-slate-400 w-6 text-center">{index + 1}</span>
        <StatusBadge status={item.status} />
      </div>
      <div className="flex-1">
        <p className="text-slate-700">{item.text}</p>
        {isEditingNotes ? (
            <div className="mt-2 flex gap-2">
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2 border rounded-md text-sm"
                    rows={2}
                    placeholder="Add corrective actions or observations..."
                />
                <button onClick={handleNoteSave} className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm self-start">Save</button>
            </div>
        ) : (
            item.notes && <p className="text-sm text-slate-500 mt-1 pl-2 border-l-2 border-slate-300 whitespace-pre-wrap"><em>{item.notes}</em></p>
        )}
      </div>
      <div className="flex items-center gap-1 sm:gap-2 self-end sm:self-center">
        {item.status === Status.NON_COMPLIANT && !disabled && (
            <button
                onClick={handleLocateClick}
                title="Smart Hazard Locator"
                disabled={isLoading}
                className="p-2 flex items-center gap-1 rounded-full text-fuchsia-600 hover:bg-fuchsia-100 disabled:opacity-50 disabled:cursor-wait"
            >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-fuchsia-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <SparklesIcon />
                )}
            </button>
        )}
        {showAiSuggestionButton && !disabled && (
             <button
                onClick={() => onLocateHazard(item.text)}
                title="Get AI Hazard Suggestions"
                disabled={isLoading}
                className="p-2 flex items-center gap-1 rounded-full text-blue-600 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-wait"
            >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <SparklesIcon />
                )}
            </button>
        )}
        <ActionButton icon={<CheckIcon />} label="Approved" onClick={() => onStatusChange(Status.COMPLIANT)} className="text-green-600 hover:bg-green-100" disabled={disabled} />
        <ActionButton icon={<EditIcon />} label="Edit / Modify" onClick={() => setIsEditingNotes(!isEditingNotes)} className="text-blue-600 hover:bg-blue-100" disabled={disabled} />
        <ActionButton icon={<CrossIcon />} label="Dismantled / Cancelled" onClick={() => onStatusChange(Status.NON_COMPLIANT)} className="text-red-600 hover:bg-red-100" disabled={disabled} />
        <ActionButton icon={<PendingIcon />} label="Not Applicable" onClick={() => onStatusChange(Status.NOT_APPLICABLE)} className="text-yellow-600 hover:bg-yellow-100" disabled={disabled} />
        <ActionButton icon={<RefreshIcon />} label="Re-inspection Required" onClick={() => onStatusChange(Status.NON_COMPLIANT)} className="text-purple-600 hover:bg-purple-100" disabled={disabled} />
      </div>
    </div>
  );
};

export default ChecklistItem;