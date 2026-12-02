import type { PayslipFields } from "../types/payroll";

export interface PayslipTotals {
  gross: number;
  net: number;
}

export const computePayslipTotals = (fields: PayslipFields): PayslipTotals => {
  const gross = fields.baseByDays + fields.otPay + fields.bonus + fields.kpi + fields.otherPay
    + fields.onsiteAllowance + fields.responsibilityAllowance + fields.trainingSupport
    + fields.parking + fields.otherAllowances;
  const deductions = fields.bhxh + fields.pit + fields.debt + fields.advance;
  return { gross, net: gross - deductions + fields.backPay };
};
