import React from 'react';
import { ChecklistType, Status, ProjectDetails, PpeLogItem, PpeStatusValue, ChecklistItemType, PpeItemKey, ToolLogItem, ToolStatusValue, FirstAidLogItem } from '../types';
import { CrossIcon } from './Icons';
import StatusBadge from './StatusBadge';

interface ReportModalProps {
  checklists: ChecklistType[];
  onClose: () => void;
  projectDetails: ProjectDetails;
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

const getRequiredQty = (qty: string): number => {
    const parsed = parseInt(qty.split('/').pop()?.replace(/\D/g, '') || '0', 10);
    return isNaN(parsed) ? 0 : parsed;
};

const ReportModal: React.FC<ReportModalProps> = ({ checklists, onClose, projectDetails }) => {
  
  const printReport = () => {
    const printContents = document.getElementById('print-area')?.innerHTML;
    const originalContents = document.body.innerHTML;
    if (printContents) {
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); // Reload to restore styles and event handlers
    }
  };

  const getOverallStats = () => {
    let total = 0;
    const counts = {
        [Status.COMPLIANT]: 0,
        [Status.NON_COMPLIANT]: 0,
        [Status.NOT_APPLICABLE]: 0,
        [Status.NOT_VERIFIED]: 0,
    };
    const ppeCounts = {
        [PpeStatusValue.PASS]: 0,
        [PpeStatusValue.FAIL]: 0,
        [PpeStatusValue.NA]: 0,
    }
    const toolCounts = {
        [ToolStatusValue.PASS]: 0,
        [ToolStatusValue.FAIL]: 0,
    }
    const firstAidCounts = { compliant: 0, nonCompliant: 0 };


    checklists.forEach(cl => {
        if(cl.id === 'ppe') {
            (cl.items as PpeLogItem[]).forEach(item => {
                Object.values(item.ppe).forEach(status => {
                    total++;
                    ppeCounts[status]++;
                });
            });
        } else if (cl.id === 'tools') {
            (cl.items as ToolLogItem[]).forEach(item => {
                total++;
                toolCounts[item.status]++;
            });
        } else if (cl.id === 'first_aid') {
            (cl.items as FirstAidLogItem[]).forEach(item => {
                total++;
                const required = getRequiredQty(item.requiredQty);
                if (item.actualQty >= required) {
                    firstAidCounts.compliant++;
                } else {
                    firstAidCounts.nonCompliant++;
                }
            });
        }
        else {
            (cl.items as ChecklistItemType[]).forEach(item => {
                total++;
                counts[item.status]++;
            });
        }
    });

    return { 
        total, 
        compliant: counts[Status.COMPLIANT] + ppeCounts[PpeStatusValue.PASS] + toolCounts[ToolStatusValue.PASS] + firstAidCounts.compliant,
        nonCompliant: counts[Status.NON_COMPLIANT] + ppeCounts[PpeStatusValue.FAIL] + toolCounts[ToolStatusValue.FAIL] + firstAidCounts.nonCompliant,
        notApplicable: counts[Status.NOT_APPLICABLE] + ppeCounts[PpeStatusValue.NA],
        notVerified: counts[Status.NOT_VERIFIED],
    };
  }

  const { compliant, nonCompliant, notApplicable, notVerified } = getOverallStats();

  const getPpeStatusCellStyle = (status: PpeStatusValue) => {
    switch (status) {
        case PpeStatusValue.PASS: return 'bg-green-100 text-green-800';
        case PpeStatusValue.FAIL: return 'bg-red-100 text-red-800';
        case PpeStatusValue.NA: return 'bg-yellow-100 text-yellow-800';
    }
  };
  
  const getToolStatusCellStyle = (status: ToolStatusValue) => {
    switch (status) {
        case ToolStatusValue.PASS: return 'bg-green-100 text-green-800';
        case ToolStatusValue.FAIL: return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center no-print">
            <h2 className="text-2xl font-bold">Inspection Summary Report</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100">
                <CrossIcon className="h-6 w-6 text-slate-600" />
            </button>
        </div>
        <div id="print-area" className="flex-grow overflow-y-auto p-6 space-y-6">
            <style>
                {`@media print { body { -webkit-print-color-adjust: exact; } .no-print { display: none; } }`}
            </style>
            <div className="text-center mb-6">
                <h1 className="text-3xl font-bold">HSE Inspection Report</h1>
                <p className="text-slate-500">Date: {new Date().toLocaleDateString()}</p>
            </div>

            <div className="p-4 border rounded-lg bg-slate-50 text-sm mb-6">
                <h2 className="font-bold text-lg mb-2">Project Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <div className="flex"><strong className="w-44 text-slate-600 shrink-0">Site Name:</strong><span>{projectDetails.siteName}</span></div>
                    <div className="flex"><strong className="w-44 text-slate-600 shrink-0">Location:</strong><span>{projectDetails.location}</span></div>
                    <div className="flex"><strong className="w-44 text-slate-600 shrink-0">Sub-Contractor:</strong><span>{projectDetails.subContractor}</span></div>
                    <div className="flex"><strong className="w-44 text-slate-600 shrink-0">HSE Representative:</strong><span>{projectDetails.hseRepresentative}</span></div>
                    <div className="flex"><strong className="w-44 text-slate-600 shrink-0">Project Manager:</strong><span>{projectDetails.projectManager}</span></div>
                </div>
            </div>


            <div className="grid grid-cols-4 gap-4 text-center">
                <div className="p-4 bg-green-50 rounded-lg"><div className="text-3xl font-bold text-green-600">{compliant}</div><div className="text-sm text-green-800">Compliant / Pass</div></div>
                <div className="p-4 bg-red-50 rounded-lg"><div className="text-3xl font-bold text-red-600">{nonCompliant}</div><div className="text-sm text-red-800">Non-Compliant / Fail</div></div>
                <div className="p-4 bg-yellow-50 rounded-lg"><div className="text-3xl font-bold text-yellow-600">{notApplicable}</div><div className="text-sm text-yellow-800">Not Applicable</div></div>
                <div className="p-4 bg-slate-100 rounded-lg"><div className="text-3xl font-bold text-slate-600">{notVerified}</div><div className="text-sm text-slate-800">Not Verified</div></div>
            </div>

            {checklists.map(checklist => (
                <div key={checklist.id} className="break-inside-avoid">
                    <div className="flex justify-between items-end p-3 bg-slate-100 rounded-t-lg">
                      <h3 className="text-xl font-semibold">{checklist.title}</h3>
                      {checklist.approved && <span className="text-sm font-bold text-green-600">APPROVED</span>}
                      {checklist.approved === false && <span className="text-sm font-bold text-red-600">REJECTED</span>}
                      {checklist.submitted && checklist.approved === undefined && <span className="text-sm font-bold text-yellow-600">PENDING APPROVAL</span>}
                    </div>
                    {(checklist.inspectedBy || checklist.approvedBy) && (
                         <div className="p-2 text-xs bg-slate-50 border-x text-slate-600 flex flex-col sm:flex-row sm:justify-between">
                            {checklist.inspectedBy && <span><strong>Inspected by:</strong> {checklist.inspectedBy}</span>}
                            {checklist.approvedBy && <span><strong>Approved by:</strong> {checklist.approvedBy}</span>}
                         </div>
                    )}
                    {checklist.approved && checklist.approvalNotes && (
                      <div className="p-2 text-sm bg-green-50 border-x border-b text-green-800">
                        <strong>Approval Notes:</strong> <em>{checklist.approvalNotes}</em>
                      </div>
                    )}

                    {checklist.id === 'ppe' ? (
                        <table className="w-full text-sm border-collapse">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="text-left p-2 border">Worker Name/ID</th>
                                    {ppeHeaders.map(h => <th key={h.key} className="p-2 border text-center">{h.label}</th>)}
                                    <th className="text-left p-2 border">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {(checklist.items as PpeLogItem[]).map((item) => (
                                    <tr key={item.id}>
                                        <td className="p-2 border align-top font-semibold">{item.workerName}</td>
                                        {ppeHeaders.map(h => (
                                            <td key={h.key} className={`p-2 border align-top text-center font-semibold ${getPpeStatusCellStyle(item.ppe[h.key])}`}>
                                                {item.ppe[h.key]}
                                            </td>
                                        ))}
                                        <td className="p-2 text-slate-600 italic border align-top">{item.remarks || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : checklist.id === 'tools' ? (
                        <table className="w-full text-sm border-collapse">
                             <thead className="bg-slate-50">
                                <tr>
                                    <th className="text-left p-2 border">#</th>
                                    <th className="text-left p-2 border">Tool/Equipment</th>
                                    <th className="text-left p-2 border">Serial No.</th>
                                    <th className="text-left p-2 border">Type</th>
                                    <th className="text-left p-2 border">Insp. Date</th>
                                    <th className="text-left p-2 border">Inspector</th>
                                    <th className="text-center p-2 border">Status</th>
                                    <th className="text-left p-2 border">Tag</th>
                                    <th className="text-left p-2 border">Next Insp.</th>
                                    <th className="text-left p-2 border">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(checklist.items as ToolLogItem[]).map(item => (
                                    <tr key={item.id}>
                                        <td className="p-2 border align-top">{item.no}</td>
                                        <td className="p-2 border align-top font-semibold">{item.toolName}</td>
                                        <td className="p-2 border align-top">{item.serialNo}</td>
                                        <td className="p-2 border align-top">{item.type}</td>
                                        <td className="p-2 border align-top">{item.inspectionDate}</td>
                                        <td className="p-2 border align-top">{item.inspectorName}</td>
                                        <td className={`p-2 border align-top text-center font-semibold ${getToolStatusCellStyle(item.status)}`}>{item.status}</td>
                                        <td className="p-2 border align-top">{item.tagColor}</td>
                                        <td className="p-2 border align-top">{item.nextInspectionDue}</td>
                                        <td className="p-2 border align-top text-slate-600 italic">{item.remarks || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : checklist.id === 'first_aid' ? (
                         <table className="w-full text-sm border-collapse">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="text-left p-2 border">#</th>
                                    <th className="text-left p-2 border">Item Name</th>
                                    <th className="text-left p-2 border">Required Qty</th>
                                    <th className="text-left p-2 border">Actual Qty</th>
                                    <th className="text-left p-2 border">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(checklist.items as FirstAidLogItem[]).map(item => {
                                    const required = getRequiredQty(item.requiredQty);
                                    const isCompliant = item.actualQty >= required;
                                    return (
                                        <tr key={item.id}>
                                            <td className="p-2 border align-top">{item.no}</td>
                                            <td className="p-2 border align-top font-semibold">{item.itemName}</td>
                                            <td className="p-2 border align-top text-center">{item.requiredQty}</td>
                                            <td className={`p-2 border align-top text-center font-semibold ${isCompliant ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{item.actualQty}</td>
                                            <td className="p-2 border align-top text-slate-600 italic">{item.remarks || '-'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <table className="w-full text-sm border-collapse">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="text-left p-2 w-10 border">#</th>
                                    <th className="text-left p-2 border">Item</th>
                                    <th className="text-left p-2 w-28 border">Status</th>
                                    <th className="text-left p-2 border">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {(checklist.items as ChecklistItemType[]).map((item, index) => (
                                    <tr key={item.id}>
                                        <td className="p-2 text-slate-500 border align-top">{index + 1}</td>
                                        <td className="p-2 border align-top">{item.text}</td>
                                        <td className="p-2 border align-top"><StatusBadge status={item.status} /></td>
                                        <td className="p-2 text-slate-600 italic border align-top whitespace-pre-wrap">{item.notes || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ))}
        </div>
        <div className="p-4 border-t flex justify-end no-print">
            <button
                onClick={printReport}
                className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                Print / Save as PDF
            </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;