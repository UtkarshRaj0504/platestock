import client from '../api/client';
import { WasteRecord, WasteRecordCreate, WasteRiskAssessment, WasteRiskAssessmentCreate } from '../types';

export interface BatchWasteAssessment {
  batch_id: number;
  batch_number: string;
  ingredient_id: number;
  ingredient_name: string;
  remaining_qty: number;
  unit: string;
  unit_cost: number;
  expiry_date: string;
  days_left: number | string;
  risk_level: string;
  qty_at_risk: number;
  financial_exposure: number;
  recommendation: string;
}

export interface WasteSummary {
  total_recorded_waste_cost: number;
  total_at_risk_cost: number;
  by_reason: Record<string, number>;
  assessments: BatchWasteAssessment[];
}

export const wasteService = {
  getWasteRecords: async (): Promise<WasteRecord[]> => {
    const response = await client.get<WasteRecord[]>('/waste/records');
    return response.data;
  },
  createWasteRecord: async (data: WasteRecordCreate): Promise<WasteRecord> => {
    const response = await client.post<WasteRecord>('/waste/records', data);
    return response.data;
  },
  getWasteSummary: async (): Promise<WasteSummary> => {
    const response = await client.get<WasteSummary>('/waste/summary');
    return response.data;
  },
  getAssessments: async (): Promise<BatchWasteAssessment[]> => {
    const response = await client.get<BatchWasteAssessment[]>('/waste/assessments');
    return response.data;
  },
  getWasteRiskAssessments: async (): Promise<WasteRiskAssessment[]> => {
    const response = await client.get<WasteRiskAssessment[]>('/waste/risks');
    return response.data;
  },
  createWasteRiskAssessment: async (data: WasteRiskAssessmentCreate): Promise<WasteRiskAssessment> => {
    const response = await client.post<WasteRiskAssessment>('/waste/risks', data);
    return response.data;
  },
};
