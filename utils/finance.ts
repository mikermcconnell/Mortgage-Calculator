
import { MortgageInputs, MortgageResult, AmortizationRow, Frequency } from '../types';
import { addMonths, addWeeks, format, isSameMonth, parseISO } from 'date-fns';

export const calculateMortgage = (inputs: MortgageInputs): MortgageResult => {
  const {
    loanAmount,
    homeValue = loanAmount, // Default to loan amount (100% LTV) if not set
    interestRate,
    loanTermYears,
    startDate,
    extraPayment,
    propertyTaxYearly = 0,
    homeInsuranceYearly = 0,
    pmiMonthly = 0,
    frequency = Frequency.MONTHLY,
    closingCosts = 0,
    appreciationRate = 3.0, // Default 3% appreciation
    oneTimePayment = 0,
    oneTimePaymentDate = '',
    annualPaymentIncrease = 0 // Percentage
  } = inputs;

  const annualRate = interestRate / 100;
  
  // 1. Calculate Standard Monthly Payment (Baseline)
  const monthlyRate = annualRate / 12;
  const totalMonthlyPayments = loanTermYears * 12;
  
  let baseMonthlyPI = 0;
  if (interestRate === 0) {
    baseMonthlyPI = loanAmount / totalMonthlyPayments;
  } else {
    baseMonthlyPI =
      (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonthlyPayments))) /
      (Math.pow(1 + monthlyRate, totalMonthlyPayments) - 1);
  }

  // 2. Determine Period Payment
  // Bi-Weekly Math: We take the Monthly Payment and divide by 2.
  // This results in 26 half-payments per year = 13 full payments.
  let periodPI = baseMonthlyPI;
  if (frequency === Frequency.BI_WEEKLY) {
    periodPI = baseMonthlyPI / 2;
  }

  const periodsPerYear = frequency === Frequency.BI_WEEKLY ? 26 : 12;
  
  // Escrow costs
  const periodTax = propertyTaxYearly / periodsPerYear;
  const periodInsurance = homeInsuranceYearly / periodsPerYear;

  // PMI Logic: Typically removed when LTV <= 78% of ORIGINAL value
  const originalLTVThreshold = homeValue * 0.78;
  const periodPMI = (pmiMonthly * 12) / periodsPerYear;

  // 4. Generate Schedule
  let balance = loanAmount;
  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0;
  const schedule: AmortizationRow[] = [];
  
  const startObj = new Date(startDate);
  let currentDate = startObj;

  // For appreciation calculation
  let currentHomeValue = homeValue;
  const periodAppreciationRate = Math.pow(1 + appreciationRate / 100, 1 / periodsPerYear) - 1;

  let currentPaymentNum = 1;
  const maxPeriods = loanTermYears * periodsPerYear;
  const maxIterations = maxPeriods + 600; // Buffer for very slow payoffs

  const periodRate = annualRate / periodsPerYear;

  // Check for valid lump sum date
  let lumpSumApplied = false;
  const lumpSumDateObj = oneTimePaymentDate ? new Date(oneTimePaymentDate) : null;

  // Step Up Logic vars
  let dynamicExtraPayment = extraPayment;
  let accumulatedStepUp = 0; // The amount added to principal due to annual % increase

  while (balance > 0 && currentPaymentNum <= maxIterations) {
    // Interest
    const interestForPeriod = balance * periodRate;
    let principalForPeriod = periodPI - interestForPeriod;
    
    // Apply PMI if balance is above 78% of original value
    const isPMIActive = balance > originalLTVThreshold;
    const currentPeriodPMI = isPMIActive ? periodPMI : 0;

    // Annual Payment Increase Logic
    // Every 1 year (12 months or 26 weeks), we increase the TOTAL payment by X%
    // The increase is applied entirely to PRINCIPAL
    if (annualPaymentIncrease > 0 && currentPaymentNum > 1 && (currentPaymentNum - 1) % periodsPerYear === 0) {
      // Calculate current total payment (P&I + Extra)
      const currentTotalForCalc = periodPI + dynamicExtraPayment + accumulatedStepUp;
      const increaseAmount = currentTotalForCalc * (annualPaymentIncrease / 100);
      accumulatedStepUp += increaseAmount;
    }

    // Apply extra payment + step up
    let actualExtra = dynamicExtraPayment + accumulatedStepUp;

    // Apply Lump Sum if dates match (Month and Year)
    let lumpSumForPeriod = 0;
    if (oneTimePayment > 0 && !lumpSumApplied && lumpSumDateObj) {
      if (isSameMonth(currentDate, lumpSumDateObj) && currentDate.getFullYear() === lumpSumDateObj.getFullYear()) {
        lumpSumForPeriod = oneTimePayment;
        lumpSumApplied = true;
      }
    }

    // Check payoff
    const totalPrincipalContribution = principalForPeriod + actualExtra + lumpSumForPeriod;

    if (balance < totalPrincipalContribution) {
       // Cap principal at balance
       const needed = balance;
       // We prioritize schedule principal, then lump sum, then extra
       if (needed <= principalForPeriod) {
         principalForPeriod = needed;
         actualExtra = 0;
         lumpSumForPeriod = 0;
       } else if (needed <= principalForPeriod + lumpSumForPeriod) {
         lumpSumForPeriod = needed - principalForPeriod;
         actualExtra = 0;
       } else {
         actualExtra = needed - (principalForPeriod + lumpSumForPeriod);
       }
    }
    
    const totalPrincipal = principalForPeriod + actualExtra + lumpSumForPeriod;
    balance -= totalPrincipal;
    if (balance < 0.01) balance = 0;

    totalInterestPaid += interestForPeriod;
    totalPrincipalPaid += totalPrincipal;

    // Update Home Value
    currentHomeValue = currentHomeValue * (1 + periodAppreciationRate);

    // Total Payment for this specific period
    const thisPeriodPayment = periodPI + periodTax + periodInsurance + currentPeriodPMI + actualExtra + lumpSumForPeriod;

    schedule.push({
      paymentNumber: currentPaymentNum,
      date: format(currentDate, 'MMM yyyy'),
      payment: thisPeriodPayment, 
      principal: totalPrincipal,
      interest: interestForPeriod,
      extraPayment: actualExtra + lumpSumForPeriod,
      remainingBalance: balance,
      totalInterestPaid,
      totalPrincipalPaid,
      homeValue: currentHomeValue,
      equity: currentHomeValue - balance
    });

    // Advance Date
    if (frequency === Frequency.BI_WEEKLY) {
      currentDate = addWeeks(currentDate, 2);
    } else {
      currentDate = addMonths(currentDate, 1);
    }

    currentPaymentNum++;
  }

  const payoffDate = schedule.length > 0 ? schedule[schedule.length - 1].date : startDate;
  
  // Determine initial full payment (w/ PMI) for display
  const initialTotalPayment = periodPI + periodTax + periodInsurance + (loanAmount > originalLTVThreshold ? periodPMI : 0);

  return {
    inputs,
    monthlyPayment: periodPI,
    totalPayment: initialTotalPayment, // Initial payment amount
    totalInterest: totalInterestPaid,
    payoffDate,
    schedule,
  };
};

export const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatCurrencyPrecise = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
};

export const downloadCSV = (schedule: AmortizationRow[], scenarioName: string) => {
  const headers = ['Date', 'Payment', 'Principal', 'Interest', 'Extra/LumpSum', 'Balance', 'Equity', 'Home Value'];
  const rows = schedule.map(row => [
    row.date,
    row.payment.toFixed(2),
    row.principal.toFixed(2),
    row.interest.toFixed(2),
    row.extraPayment.toFixed(2),
    row.remainingBalance.toFixed(2),
    row.equity.toFixed(2),
    row.homeValue.toFixed(2)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `MortgageSchedule_${scenarioName.replace(/\s+/g, '_')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
