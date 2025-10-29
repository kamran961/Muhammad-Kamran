import React from 'react';
import { ChecklistType, ProjectDetails } from '../types';
import { CheckIcon, CrossIcon, DashboardIcon, PendingIcon } from './Icons';

interface SidebarProps {
  checklists: ChecklistType[];
  selectedChecklistId: string | null;
  onSelectChecklist: (id: string | null) => void;
  projectDetails: ProjectDetails;
  onProjectDetailsChange: (field: keyof ProjectDetails, value: string) => void;
}

const DetailInput: React.FC<{
    label: string;
    value: string;
    field: keyof ProjectDetails;
    onChange: (field: keyof ProjectDetails, value: string) => void;
}> = ({ label, value, field, onChange }) => (
    <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(field, e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
    </div>
);

const Sidebar: React.FC<SidebarProps> = ({ checklists, selectedChecklistId, onSelectChecklist, projectDetails, onProjectDetailsChange }) => {
    const getStatusIcon = (checklist: ChecklistType) => {
        if (checklist.approved === true) {
            return <CheckIcon className="h-4 w-4 text-green-500" />;
        }
        if (checklist.approved === false) {
            return <CrossIcon className="h-4 w-4 text-red-500" />;
        }
        if (checklist.submitted) {
            return <PendingIcon className="h-4 w-4 text-yellow-500" />;
        }
        return null;
    };

  return (
    <nav className="w-80 bg-white shadow-lg flex-shrink-0 flex flex-col">
       <div className="p-4 border-b">
            <h2 className="text-lg font-semibold text-center text-slate-700">Project Details</h2>
      </div>
       <div className="p-4 border-b space-y-3">
        <DetailInput label="Site Name" field="siteName" value={projectDetails.siteName} onChange={onProjectDetailsChange} />
        <DetailInput label="Location" field="location" value={projectDetails.location} onChange={onProjectDetailsChange} />
        <DetailInput label="Sub-Contractor" field="subContractor" value={projectDetails.subContractor} onChange={onProjectDetailsChange} />
        <DetailInput label="HSE Representative (Inspector)" field="hseRepresentative" value={projectDetails.hseRepresentative} onChange={onProjectDetailsChange} />
        <DetailInput label="Project Manager (Supervisor)" field="projectManager" value={projectDetails.projectManager} onChange={onProjectDetailsChange} />
      </div>

      <div className="flex-grow overflow-y-auto">
        <ul>
          <li className="px-2 py-1 mt-2">
            <button
              onClick={() => onSelectChecklist(null)}
              className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                selectedChecklistId === null
                  ? 'bg-blue-100 text-blue-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <DashboardIcon />
              Dashboard
            </button>
          </li>
          <li className="px-4 pt-4 pb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Checklists</li>
          {checklists.map((checklist) => (
            <li key={checklist.id} className="px-2 py-1">
              <button
                onClick={() => onSelectChecklist(checklist.id)}
                className={`w-full text-left flex items-center justify-between px-4 py-3 rounded-md transition-colors ${
                  selectedChecklistId === checklist.id
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                    {checklist.icon}
                    <span>{checklist.title}</span>
                </div>
                {getStatusIcon(checklist)}
              </button>
            </li>
          ))}
        </ul>
      </div>
       <div className="p-4 border-t text-center text-xs text-slate-500">
        <p>&copy; 2024 HSE Pro Inc.</p>
      </div>
    </nav>
  );
};

export default Sidebar;
