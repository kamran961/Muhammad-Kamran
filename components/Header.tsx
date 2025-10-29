import React from 'react';
import { UserRole } from '../types';

interface HeaderProps {
    onShowReport: () => void;
    currentUserRole: UserRole;
    onRoleChange: (role: UserRole) => void;
}

const RoleSwitcher: React.FC<{
    currentRole: UserRole;
    onRoleChange: (role: UserRole) => void;
}> = ({ currentRole, onRoleChange }) => (
    <div className="flex items-center gap-2">
        <label htmlFor="role-select" className="text-sm font-medium text-slate-600">Viewing as:</label>
        <select
            id="role-select"
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="p-2 border border-slate-300 rounded-md text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
            <option value={UserRole.INSPECTOR}>{UserRole.INSPECTOR}</option>
            <option value={UserRole.SUPERVISOR}>{UserRole.SUPERVISOR}</option>
        </select>
    </div>
);

const Header: React.FC<HeaderProps> = ({ onShowReport, currentUserRole, onRoleChange }) => {
    return (
        <header className="bg-white shadow-sm p-4 flex justify-between items-center z-10">
            <h1 className="text-2xl font-bold text-slate-800">
                HSE <span className="text-blue-600">Checklist Pro</span>
            </h1>
            <div className="flex items-center gap-6">
                <RoleSwitcher currentRole={currentUserRole} onRoleChange={onRoleChange} />
                <button
                    onClick={onShowReport}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                    Generate Report
                </button>
            </div>
        </header>
    );
}

export default Header;
