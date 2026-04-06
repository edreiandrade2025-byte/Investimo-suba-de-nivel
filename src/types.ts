export interface AssetUpgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  incomeBonus: number;
  unlocked: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  salary: number;
  incomeBonus: number;
  onVacation: boolean;
  vacationEndMonth?: number;
  lastBonus?: number;
  hiredMonth: number;
}

export interface HiredService {
  id: string;
  name: string;
  cost: number;
  incomeMultiplier: number;
  category: 'plotagem' | 'som' | 'seguranca' | 'camera' | 'ecommerce' | 'app';
}

export interface MarketingCampaign {
  id: string;
  name: string;
  cost: number;
  flowBonus: number;
  active: boolean;
}

export interface Asset {
  id: string;
  name: string;
  customName?: string;
  price: number;
  passiveIncome: number;
  category: 'real-estate' | 'luxury' | 'business' | 'vehicle' | 'bank';
  marketType: 'good' | 'company';
  upgrades: AssetUpgrade[];
  staff: StaffMember[];
  hiredServices: HiredService[];
  marketingCampaigns: MarketingCampaign[];
  maxEmployees: number;
  customerFlow: number;
  utilities: {
    water: number;
    electricity: number;
  };
  stats: {
    totalCustomers: number;
    totalRevenue: number;
    specificActions: number; // loans given, services sold, etc.
  };
  hrPolicy?: {
    mealVoucher: boolean;
    foodVoucher: boolean;
    transportVoucher: boolean;
    bonusPercentage: number;
  };
}

export interface Loan {
  id: string;
  amount: number;
  totalToPay: number;
  remainingPay: number;
  monthlyPayment: number;
  collateralAssetId?: string;
}

export interface Transaction {
  id: string;
  type: 'purchase' | 'monthly_report' | 'loan' | 'init' | 'hiring' | 'upgrade' | 'marketing' | 'service' | 'reward' | 'dismissal';
  amount: number;
  timestamp: number;
  description: string;
  details?: {
    passiveIncome?: number;
    loanPayments?: number;
    salaries?: number;
    utilities?: number;
    services?: number;
    marketing?: number;
    netCashFlow?: number;
  };
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  salary: number;
  benefit: {
    category: 'real-estate' | 'luxury' | 'business' | 'vehicle' | 'bank' | 'all';
    multiplier: number;
  };
  hiredMonth: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  completed: boolean;
  notified?: boolean;
  claimed: boolean;
  type: 'balance' | 'assets' | 'staff' | 'revenue' | 'month';
}

export interface GameState {
  balance: number;
  portfolio: Asset[];
  loans: Loan[];
  employees: Employee[];
  missions: Mission[];
  month: number;
  history: Transaction[];
  currentView: 'home' | 'market' | 'portfolio' | 'company-details' | 'ranking' | 'missions';
  selectedAssetId: string | null;
  user: {
    uid: string;
    displayName: string | null;
    photoURL: string | null;
  } | null;
}
