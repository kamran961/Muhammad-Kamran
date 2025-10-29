

import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChecklistType, Status, PpeLogItem, PpeStatusValue, ChecklistItemType, ToolLogItem, ToolStatusValue, FirstAidLogItem } from '../types';

interface DashboardProps {
  checklists: ChecklistType[];
}

const getRequiredQty = (qty: string): number => {
    const parsed = parseInt(qty.split('/').pop()?.replace(/\D/g, '') || '0', 10);
    return isNaN(parsed) ? 0 : parsed;
};

const Dashboard: React.FC<DashboardProps> = ({ checklists }) => {
  const stats = useMemo(() => {
    let totalItems = 0;
    let compliant = 0;
    let nonCompliant = 0;
    let notApplicable = 0;
    let notVerified = 0;

    checklists.forEach(cl => {
      if (cl.id === 'ppe') {
        (cl.items as PpeLogItem[]).forEach(logItem => {
          Object.values(logItem.ppe).forEach(status => {
            totalItems++;
            switch (status) {
              case PpeStatusValue.PASS: compliant++; break;
              case PpeStatusValue.FAIL: nonCompliant++; break;
              case PpeStatusValue.NA: notApplicable++; break;
            }
          });
        });
      } else if (cl.id === 'tools') {
        (cl.items as ToolLogItem[]).forEach(logItem => {
          totalItems++;
          switch (logItem.status) {
            case ToolStatusValue.PASS: compliant++; break;
            case ToolStatusValue.FAIL: nonCompliant++; break;
          }
        });
      } else if (cl.id === 'first_aid') {
        (cl.items as FirstAidLogItem[]).forEach(item => {
            totalItems++;
            const required = getRequiredQty(item.requiredQty);
            if (item.actualQty >= required) {
                compliant++;
            } else {
                nonCompliant++;
            }
        });
      }
      else {
        (cl.items as ChecklistItemType[]).forEach(item => {
          totalItems++;
          switch (item.status) {
            case Status.COMPLIANT: compliant++; break;
            case Status.NON_COMPLIANT: nonCompliant++; break;
            case Status.NOT_APPLICABLE: notApplicable++; break;
            case Status.NOT_VERIFIED: notVerified++; break;
          }
        });
      }
    });

    const complianceRate = totalItems > 0 ? (compliant / (totalItems - notApplicable - notVerified)) * 100 : 0;
    return {
      totalItems,
      compliant,
      nonCompliant,
      notApplicable,
      notVerified,
      complianceRate: isNaN(complianceRate) ? 0 : complianceRate,
    };
  }, [checklists]);

  const chartData = useMemo(() => {
    return checklists.map(cl => {
      const breakdown = {
        compliant: 0,
        nonCompliant: 0,
        notApplicable: 0,
        notVerified: 0,
      };

      if (cl.id === 'ppe') {
        (cl.items as PpeLogItem[]).forEach(logItem => {
          Object.values(logItem.ppe).forEach(status => {
            if (status === PpeStatusValue.PASS) breakdown.compliant++;
            else if (status === PpeStatusValue.FAIL) breakdown.nonCompliant++;
            else if (status === PpeStatusValue.NA) breakdown.notApplicable++;
          });
        });
      } else if (cl.id === 'tools') {
        (cl.items as ToolLogItem[]).forEach(logItem => {
          if (logItem.status === ToolStatusValue.PASS) breakdown.compliant++;
          else if (logItem.status === ToolStatusValue.FAIL) breakdown.nonCompliant++;
        });
      } else if (cl.id === 'first_aid') {
        (cl.items as FirstAidLogItem[]).forEach(item => {
            const required = getRequiredQty(item.requiredQty);
            if (item.actualQty >= required) {
                breakdown.compliant++;
            } else {
                breakdown.nonCompliant++;
            }
        });
      }
       else {
        (cl.items as ChecklistItemType[]).forEach(item => {
          if (item.status === Status.COMPLIANT) breakdown.compliant++;
          else if (item.status === Status.NON_COMPLIANT) breakdown.nonCompliant++;
          else if (item.status === Status.NOT_APPLICABLE) breakdown.notApplicable++;
          else breakdown.notVerified++;
        });
      }
      return {
        name: cl.title,
        ...breakdown,
      };
    });
  }, [checklists]);

  const StatCard: React.FC<{ title: string; value: string | number; color: string; }> = ({ title, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-sm font-medium text-slate-500 uppercase">{title}</h3>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-slate-800">Inspection Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Overall Compliance" value={`${stats.complianceRate.toFixed(1)}%`} color="text-blue-600" />
        <StatCard title="Compliant Items" value={stats.compliant} color="text-green-600" />
        <StatCard title="Non-Compliant Items" value={stats.nonCompliant} color="text-red-600" />
        <StatCard title="Pending Verification" value={stats.notVerified + stats.notApplicable} color="text-gray-600" />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-slate-700">Status by Category</h3>
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip
                contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(5px)',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.5rem',
                }}
              />
              <Legend />
              <Bar dataKey="compliant" stackId="a" fill="#22c55e" name="Compliant" />
              <Bar dataKey="nonCompliant" stackId="a" fill="#ef4444" name="Non-Compliant" />
              <Bar dataKey="notApplicable" stackId="a" fill="#f59e0b" name="Not Applicable" />
              <Bar dataKey="notVerified" stackId="a" fill="#6b7280" name="Not Verified" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;