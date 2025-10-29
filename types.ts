import type React from 'react';

export enum Status {
  COMPLIANT,
  NON_COMPLIANT,
  NOT_APPLICABLE,
  NOT_VERIFIED,
}

export enum UserRole {
  INSPECTOR = 'Inspector',
  SUPERVISOR = 'Supervisor',
}

export interface ChecklistItemType {
  id: number;
  text: string;
  status: Status;
  notes: string;
}

export enum PpeStatusValue {
    PASS = 'Pass',
    FAIL = 'Fail',
    NA = 'N/A',
}

export type PpeItemKey = 'helmet' | 'safetyShoes' | 'highVisVest' | 'gloves' | 'eyeProtection' | 'respiratoryProtection' | 'fallProtection';

export interface PpeLogItem {
    id: number;
    workerName: string;
    ppe: Record<PpeItemKey, PpeStatusValue>;
    remarks: string;
    inspectorName: string;
    inspectionDate: string;
}

export enum ToolStatusValue {
    PASS = 'Pass',
    FAIL = 'Fail',
}

export interface ToolLogItem {
    id: number;
    no: number;
    toolName: string;
    serialNo: string;
    type: string;
    inspectionDate: string;
    inspectorName: string;
    status: ToolStatusValue;
    tagColor: string;
    nextInspectionDue: string;
    remarks: string;
}

export interface FirstAidLogItem {
    id: number;
    no: number;
    itemName: string;
    requiredQty: string; // Can be "20" or "1 bottle / 10 wipes"
    actualQty: number;
    remarks: string;
}


export interface ChecklistType {
  id: string;
  title: string;
  icon: React.ReactNode;
  items: (ChecklistItemType | PpeLogItem | ToolLogItem | FirstAidLogItem)[];
  submitted: boolean;
  approved?: boolean;
  approvalNotes?: string;
  inspectedBy?: string;
  approvedBy?: string;
}

export interface ProjectDetails {
  siteName: string;
  location: string;
  subContractor: string;
  hseRepresentative: string;
  projectManager: string;
}