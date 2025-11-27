
export enum Frequency {
  MONTHLY = 'Monthly',
  BI_WEEKLY = 'Bi-Weekly'
}

export interface MortgageInputs {
  id: string;
  name: string;
  loanAmount: number;
  homeValue?: number; // Market value at start of loan
  interestRate: number;
  loanTermYears: number;
  startDate: string;
  extraPayment: number;
  propertyTaxYearly?: number;
  homeInsuranceYearly?: number;
  pmiMonthly?: number;
  frequency: Frequency;
  // Advanced Financial Features
  closingCosts?: number; // Cost to initiate loan (for Breakeven)
  appreciationRate?: number; // Annual property appreciation %
  oneTimePayment?: number; // Lump sum principal payment
  oneTimePaymentDate?: string; // Date of lump sum
  annualPaymentIncrease?: number; // Percentage increase of total payment per year
}

export interface AmortizationRow {
  paymentNumber: number;
  date: string;
  payment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  remainingBalance: number;
  totalInterestPaid: number;
  totalPrincipalPaid: number;
  homeValue: number; // Projected property value
  equity: number; // homeValue - remainingBalance
}

export interface MortgageResult {
  inputs: MortgageInputs;
  monthlyPayment: number; // Represents the P&I for the period (Monthly or Bi-Weekly)
  totalPayment: number; // Represents P&I + Escrow for the period
  totalInterest: number;
  payoffDate: string;
  schedule: AmortizationRow[];
}

export type ViewState = 'DASHBOARD' | 'CALCULATOR' | 'SCENARIOS' | 'AI_ADVISOR';
