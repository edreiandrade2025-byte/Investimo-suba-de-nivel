import { useState, useEffect, ReactNode, FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  History,
  AlertCircle,
  CheckCircle2,
  Ship,
  Home,
  Truck,
  Landmark,
  ArrowRightCircle,
  DollarSign,
  PieChart,
  Briefcase,
  ChevronRight,
  Users,
  UserPlus,
  BadgeDollarSign,
  Settings,
  Plus,
  X,
  Zap,
  Building,
  Edit2,
  Users2,
  ShoppingCart,
  HandCoins,
  Trophy,
  LogIn,
  LogOut,
  HeartHandshake,
  Utensils,
  ShoppingBag,
  Bus,
  Target,
  Lock,
  Gift
} from 'lucide-react';
import { GameState, Asset, Loan, Transaction, Employee, AssetUpgrade, StaffMember, HiredService, MarketingCampaign, Mission } from './types';
import { auth, db, signInWithGoogle, logout } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore';

const INITIAL_BALANCE = 1000000000.0;
const LOAN_INTEREST = 0.15;

const AVAILABLE_EMPLOYEES: Omit<Employee, 'id' | 'hiredMonth'>[] = [
  { name: "Carlos Silva", role: "Gestor de Frota", salary: 4500, benefit: { category: 'vehicle', multiplier: 1.2 } },
  { name: "Ana Santos", role: "Especialista em Lavagem", salary: 2200, benefit: { category: 'vehicle', multiplier: 1.1 } },
  { name: "Roberto Oliveira", role: "Especialista em Entrega", salary: 3000, benefit: { category: 'business', multiplier: 1.15 } },
  { name: "Mariana Costa", role: "Auxiliar Administrativo", salary: 2800, benefit: { category: 'all', multiplier: 1.05 } },
  { name: "Fernando Souza", role: "Auxiliar Financeiro", salary: 3500, benefit: { category: 'all', multiplier: 1.08 } },
  { name: "Juliana Lima", role: "Vendedor", salary: 2500, benefit: { category: 'business', multiplier: 1.25 } },
  { name: "Ricardo Rocha", role: "Repositor", salary: 1800, benefit: { category: 'business', multiplier: 1.05 } },
  { name: "Paulo Mendes", role: "Entregador", salary: 2000, benefit: { category: 'business', multiplier: 1.1 } },
];

const MARKET_ASSETS: Omit<Asset, 'id' | 'hiredServices' | 'utilities' | 'marketingCampaigns'>[] = [
  { name: "Mansão em Angra", price: 2000000, passiveIncome: 15000, category: 'real-estate', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 200, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Iate Azimut 60", price: 5000000, passiveIncome: -5000, category: 'luxury', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 50, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Frota de Entrega", price: 50000, passiveIncome: 8000, category: 'business', marketType: 'company', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 500, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Apartamento Centro", price: 450000, passiveIncome: 2800, category: 'real-estate', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 100, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Franquia Café", price: 150000, passiveIncome: 4500, category: 'business', marketType: 'company', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 1000, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Carro de Luxo", price: 350000, passiveIncome: -2500, category: 'luxury', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 20, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Galpão Logístico", price: 1200000, passiveIncome: 11000, category: 'real-estate', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 300, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Startup SaaS", price: 800000, passiveIncome: 18000, category: 'business', marketType: 'company', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 2000, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Banco de Investimentos", price: 500000000, passiveIncome: 5000000, category: 'bank', marketType: 'company', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 50000, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Moto Esportiva", price: 80000, passiveIncome: -1000, category: 'vehicle', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 10, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Carro Popular", price: 45000, passiveIncome: -500, category: 'vehicle', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 5, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Apartamento de Luxo", price: 1500000, passiveIncome: 8000, category: 'real-estate', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 150, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Moto de Trilha", price: 25000, passiveIncome: -300, category: 'vehicle', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 5, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Lancha de Pesca", price: 120000, passiveIncome: -2000, category: 'luxury', marketType: 'good', upgrades: [], staff: [], maxEmployees: 5, customerFlow: 20, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
];

const CUSTOM_MARKET_OPTIONS: Omit<Asset, 'id' | 'hiredServices' | 'utilities' | 'marketingCampaigns' | 'marketType'>[] = [
  { name: "Loja de Roupas", price: 250000, passiveIncome: 12000, category: 'business', upgrades: [], staff: [], maxEmployees: 10, customerFlow: 1500, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Concessionária de Carros", price: 1500000, passiveIncome: 85000, category: 'business', upgrades: [], staff: [], maxEmployees: 20, customerFlow: 500, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Joalheria", price: 3000000, passiveIncome: 150000, category: 'luxury', upgrades: [], staff: [], maxEmployees: 8, customerFlow: 200, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Loja de Diamantes", price: 10000000, passiveIncome: 450000, category: 'luxury', upgrades: [], staff: [], maxEmployees: 12, customerFlow: 100, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
  { name: "Loja de Materiais de Construção", price: 1200000, passiveIncome: 65000, category: 'business', upgrades: [], staff: [], maxEmployees: 25, customerFlow: 800, stats: { totalCustomers: 0, totalRevenue: 0, specificActions: 0 } },
];

const STAFF_NAMES = [
  "Carlos", "Ana", "Roberto", "Mariana", "Fernando", "Juliana", "Ricardo", "Paulo",
  "Beatriz", "Lucas", "Gabriel", "Larissa", "Thiago", "Camila", "Bruno", "Amanda",
  "Rafael", "Fernanda", "Gustavo", "Letícia", "Marcelo", "Patrícia", "Sérgio", "Renata"
];

const STAFF_SURNAMES = [
  "Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira",
  "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Almeida", "Lopes",
  "Soares", "Fernandes", "Vieira", "Barbosa", "Rocha", "Dias", "Nascimento", "Andrade"
];

const generateStaffName = () => {
  const name = STAFF_NAMES[Math.floor(Math.random() * STAFF_NAMES.length)];
  const surname = STAFF_SURNAMES[Math.floor(Math.random() * STAFF_SURNAMES.length)];
  return `${name} ${surname}`;
};

const ROLE_OPTIONS: Record<Asset['category'], { role: string, salary: number, bonus: number, level: 'Junior' | 'Pleno' | 'Senior' | 'Especialista', benefits: string }[]> = {
  'business': [
    { role: 'Vendedor Jr', salary: 2200, bonus: 400, level: 'Junior', benefits: 'VR + VT' },
    { role: 'Vendedor Pl', salary: 3500, bonus: 800, level: 'Pleno', benefits: 'VR + VT + Plano de Saúde' },
    { role: 'Vendedor Sr', salary: 5500, bonus: 1500, level: 'Senior', benefits: 'VR + VT + Plano de Saúde + PLR' },
    { role: 'Gerente de Vendas', salary: 8500, bonus: 3000, level: 'Especialista', benefits: 'VR + VA + VT + Plano de Saúde + PLR + Carro' },
    { role: 'Repositor', salary: 1800, bonus: 200, level: 'Junior', benefits: 'VR + VT' },
    { role: 'Caixa', salary: 2200, bonus: 100, level: 'Junior', benefits: 'VR + VT' },
    { role: 'Gerente de Loja', salary: 7500, bonus: 2500, level: 'Senior', benefits: 'VR + VA + VT + Plano de Saúde + PLR' }
  ],
  'vehicle': [
    { role: 'Lavador Jr', salary: 1800, bonus: 300, level: 'Junior', benefits: 'VT' },
    { role: 'Mecânico Pl', salary: 4000, bonus: 1000, level: 'Pleno', benefits: 'VR + VT + Seguro de Vida' },
    { role: 'Gestor de Frota Sr', salary: 7000, bonus: 2500, level: 'Senior', benefits: 'VR + VA + VT + Plano de Saúde' },
    { role: 'Motorista Especialista', salary: 4500, bonus: 1200, level: 'Especialista', benefits: 'VR + VT + Seguro de Vida' }
  ],
  'bank': [
    { role: 'Escriturário', salary: 3000, bonus: 800, level: 'Junior', benefits: 'VR + VA + VT' },
    { role: 'Analista Pl', salary: 6500, bonus: 3000, level: 'Pleno', benefits: 'VR + VA + VT + Plano de Saúde' },
    { role: 'Analista Sr', salary: 10000, bonus: 6000, level: 'Senior', benefits: 'VR + VA + VT + Plano de Saúde + PLR' },
    { role: 'Gerente de Contas Sr', salary: 15000, bonus: 12000, level: 'Senior', benefits: 'VR + VA + VT + Plano de Saúde + PLR + Bônus Anual' },
    { role: 'Diretor Regional', salary: 25000, bonus: 25000, level: 'Especialista', benefits: 'VR + VA + VT + Plano de Saúde + PLR + Bônus Anual + Stock Options' }
  ],
  'real-estate': [
    { role: 'Zelador', salary: 2000, bonus: 100, level: 'Junior', benefits: 'VT + Cesta Básica' },
    { role: 'Corretor Jr', salary: 3500, bonus: 1500, level: 'Junior', benefits: 'Comissão + VT' },
    { role: 'Corretor Sr', salary: 7000, bonus: 4000, level: 'Senior', benefits: 'Comissão + VT + Plano de Saúde' },
    { role: 'Avaliador Especialista', salary: 9000, bonus: 3000, level: 'Especialista', benefits: 'VR + VT + Plano de Saúde' }
  ],
  'luxury': [
    { role: 'Segurança Jr', salary: 4000, bonus: 200, level: 'Junior', benefits: 'VR + VT + Seguro de Vida' },
    { role: 'Segurança Sr', salary: 8000, bonus: 1000, level: 'Senior', benefits: 'VR + VT + Seguro de Vida + Adicional Noturno' },
    { role: 'Chef Executivo', salary: 15000, bonus: 2000, level: 'Especialista', benefits: 'VR + Plano de Saúde + Moradia' },
    { role: 'Mordomo Chefe', salary: 12000, bonus: 1000, level: 'Senior', benefits: 'VR + Plano de Saúde + Moradia' },
    { role: 'Piloto de Elite', salary: 35000, bonus: 5000, level: 'Especialista', benefits: 'VR + Seguro de Vida + Plano de Saúde + Alojamento' }
  ]
};

const CATEGORY_UPGRADES: Record<Asset['category'], Omit<AssetUpgrade, 'id' | 'unlocked'>[]> = {
  'business': [
    { name: 'Logística Avançada', description: 'Otimiza a entrega de produtos.', cost: 50000, incomeBonus: 5000 },
    { name: 'Marketing Digital', description: 'Aumenta a visibilidade online.', cost: 30000, incomeBonus: 3000 },
    { name: 'Gestão de Estoque', description: 'Reduz desperdícios e custos.', cost: 20000, incomeBonus: 2000 },
    { name: 'Decoração de Vitrine', description: 'Atrai mais clientes passantes.', cost: 15000, incomeBonus: 2500 },
    { name: 'Ar Condicionado Central', description: 'Melhora o conforto dos clientes.', cost: 40000, incomeBonus: 4000 }
  ],
  'vehicle': [
    { name: 'Sistema de Rastreamento', description: 'Melhor segurança para a frota.', cost: 15000, incomeBonus: 1500 },
    { name: 'Lavagem Ecológica', description: 'Reduz custos de água.', cost: 10000, incomeBonus: 1000 },
    { name: 'Manutenção Preventiva', description: 'Aumenta a vida útil dos veículos.', cost: 25000, incomeBonus: 2500 }
  ],
  'bank': [
    { name: 'Sistema de Crédito IA', description: 'Reduz inadimplência e aumenta lucro.', cost: 10000000, incomeBonus: 2000000 },
    { name: 'Segurança Digital', description: 'Protege contra fraudes.', cost: 5000000, incomeBonus: 1000000 },
    { name: 'Agências Premium', description: 'Atrai clientes de alta renda.', cost: 20000000, incomeBonus: 5000000 }
  ],
  'real-estate': [
    { name: 'Reforma de Luxo', description: 'Valoriza o aluguel do imóvel.', cost: 100000, incomeBonus: 15000 },
    { name: 'Área de Lazer', description: 'Atrai mais inquilinos.', cost: 50000, incomeBonus: 8000 },
    { name: 'Sistema de Energia Solar', description: 'Reduz custos operacionais.', cost: 30000, incomeBonus: 5000 }
  ],
  'luxury': [
    { name: 'Heliponto', description: 'Acesso exclusivo para VIPs.', cost: 500000, incomeBonus: 0 },
    { name: 'Sistema de Som Premium', description: 'Entretenimento de alta qualidade.', cost: 100000, incomeBonus: 0 },
    { name: 'Interior Customizado', description: 'Design exclusivo e luxuoso.', cost: 300000, incomeBonus: 0 }
  ]
};

const AVAILABLE_SERVICES: Omit<HiredService, 'id'>[] = [
  { name: 'Serviço de Plotagem', cost: 5000, incomeMultiplier: 1.05, category: 'plotagem' },
  { name: 'Serviço de Som Automotivo', cost: 8000, incomeMultiplier: 1.08, category: 'som' },
  { name: 'Segurança Patrimonial', cost: 12000, incomeMultiplier: 1.02, category: 'seguranca' },
  { name: 'Sistema de Câmeras', cost: 15000, incomeMultiplier: 1.03, category: 'camera' },
  { name: 'Plataforma E-commerce', cost: 25000, incomeMultiplier: 1.15, category: 'ecommerce' },
  { name: 'Aplicativo Próprio', cost: 40000, incomeMultiplier: 1.20, category: 'app' },
];

const AVAILABLE_MARKETING: Omit<MarketingCampaign, 'id' | 'active'>[] = [
  { name: 'Redes Sociais', cost: 2000, flowBonus: 50 },
  { name: 'Rádio Local', cost: 5000, flowBonus: 150 },
  { name: 'Outdoor', cost: 10000, flowBonus: 300 },
  { name: 'TV Regional', cost: 50000, flowBonus: 1000 },
  { name: 'Campanha Nacional', cost: 200000, flowBonus: 5000 },
];

const INITIAL_MISSIONS: Mission[] = [
  { id: '1', title: 'Primeiros Passos', description: 'Adquira seu primeiro bem ou empresa.', target: 1, current: 0, reward: 5000, completed: false, notified: false, claimed: false, type: 'assets' },
  { id: '2', title: 'Pequeno Empreendedor', description: 'Contrate 3 funcionários em suas empresas.', target: 3, current: 0, reward: 10000, completed: false, notified: false, claimed: false, type: 'staff' },
  { id: '3', title: 'Acúmulo de Capital', description: 'Alcance um saldo de R$ 100.000.', target: 100000, current: 0, reward: 20000, completed: false, notified: false, claimed: false, type: 'balance' },
  { id: '4', title: 'Visão de Futuro', description: 'Sobreviva por 12 meses no mercado.', target: 12, current: 1, reward: 50000, completed: false, notified: false, claimed: false, type: 'month' },
  { id: '5', title: 'Magnata Local', description: 'Tenha 5 ativos em seu portfólio.', target: 5, current: 0, reward: 100000, completed: false, notified: false, claimed: false, type: 'assets' },
];

export default function App() {
  const [game, setGame] = useState<GameState>({
    balance: INITIAL_BALANCE,
    portfolio: [],
    loans: [],
    employees: [],
    missions: INITIAL_MISSIONS,
    month: 1,
    history: [{
      id: crypto.randomUUID(),
      type: 'init',
      amount: INITIAL_BALANCE,
      timestamp: Date.now(),
      description: "Capital Inicial"
    }],
    currentView: 'home',
    selectedAssetId: null,
    user: null
  });

  const [rankings, setRankings] = useState<any[]>([]);
  const [rankingType, setRankingType] = useState<'netWorth' | 'balance'>('netWorth');
  const [hasSkippedLogin, setHasSkippedLogin] = useState(false);
  const [marketTab, setMarketTab] = useState<'goods' | 'companies'>('goods');

  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);

  const [showReport, setShowReport] = useState(false);

  const [buyingAsset, setBuyingAsset] = useState<Omit<Asset, 'id'> | null>(null);
  const [sellingAsset, setSellingAsset] = useState<{ asset: Asset, valuation: number } | null>(null);
  const [newAssetName, setNewAssetName] = useState("");

  // Auth and Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setGame(prev => ({
          ...prev,
          user: {
            uid: user.uid,
            displayName: user.displayName,
            photoURL: user.photoURL
          }
        }));
        
        // Load user data if exists
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          // You could load progress here if you want persistent game state
          // For now we just sync the user profile
        }
      } else {
        setGame(prev => ({ ...prev, user: null }));
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync to Rankings
  useEffect(() => {
    if (game.user) {
      const syncData = async () => {
        try {
          await setDoc(doc(db, 'users', game.user!.uid), {
            uid: game.user!.uid,
            displayName: game.user!.displayName,
            photoURL: game.user!.photoURL,
            balance: game.balance,
            netWorth: netWorth,
            month: game.month,
            lastUpdated: serverTimestamp()
          }, { merge: true });
        } catch (e) {
          console.error("Sync error:", e);
        }
      };
      const timer = setTimeout(syncData, 5000); // Sync every 5s of inactivity
      return () => clearTimeout(timer);
    }
  }, [game.balance, game.portfolio, game.loans, game.user]);

  // Load Rankings
  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy(rankingType, 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data());
      setRankings(data);
    });
    return () => unsubscribe();
  }, [rankingType]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Mission Completion Notification
  useEffect(() => {
    const unnotifiedMissions = game.missions.filter(m => m.completed && m.notified === false);
    if (unnotifiedMissions.length > 0) {
      unnotifiedMissions.forEach(m => {
        notify(`Missão Concluída: ${m.title}!`, 'success');
      });
      
      setGame(prev => ({
        ...prev,
        missions: prev.missions.map(m => {
          if (m.completed && m.notified === false) {
            return { ...m, notified: true };
          }
          return m;
        })
      }));
    }
  }, [game.missions]);

  // Balance Mission Tracking
  useEffect(() => {
    updateMissionProgress('balance', game.balance, true);
  }, [game.balance]);

  // Customer Arrival Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (game.portfolio.length > 0) {
        const randomAsset = game.portfolio[Math.floor(Math.random() * game.portfolio.length)];
        let action = "";
        
        switch(randomAsset.category) {
          case 'bank': action = "solicitando um empréstimo"; break;
          case 'business': action = "adquirindo um serviço"; break;
          case 'vehicle': action = "alugando um veículo"; break;
          case 'real-estate': action = "assinando um contrato de aluguel"; break;
          case 'luxury': action = "visitando a propriedade"; break;
        }

        if (action) {
          notify(`Novo Cliente em ${randomAsset.customName || randomAsset.name}: ${action}!`, 'info');
        }
      }
    }, 15000); // Every 15 seconds

    return () => clearInterval(interval);
  }, [game.portfolio]);

  const notify = (message: string, type: 'success' | 'error' | 'info') => {
    setNotification({ message, type });
  };

  const confirmarCompra = () => {
    if (!buyingAsset) return;
    
    const marketAsset = buyingAsset;
    const upgrades = (CATEGORY_UPGRADES[marketAsset.category] || []).map((u, i) => ({
      ...u,
      id: (i + 1).toString(),
      unlocked: false
    }));
    
    const newAsset: Asset = {
      id: crypto.randomUUID(),
      ...marketAsset,
      customName: newAssetName || marketAsset.name,
      upgrades,
      staff: [],
      hiredServices: [],
      marketingCampaigns: [],
      maxEmployees: 5,
      customerFlow: Math.floor(marketAsset.price / 10000) + 10,
      utilities: {
        water: Math.floor(Math.random() * 500) + 200,
        electricity: Math.floor(Math.random() * 1500) + 500,
      },
      stats: {
        totalCustomers: 0,
        totalRevenue: 0,
        specificActions: 0
      }
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'purchase',
      amount: -marketAsset.price,
      timestamp: Date.now(),
      description: `Aquisição: ${newAsset.customName}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - marketAsset.price,
      portfolio: [...prev.portfolio, newAsset],
      history: [newTransaction, ...prev.history]
    }));

    updateMissionProgress('assets', game.portfolio.length + 1, true);
    notify(`Sucesso! Você adquiriu ${newAsset.customName} por R$ ${marketAsset.price.toLocaleString()}.`, 'success');
    setBuyingAsset(null);
    setNewAssetName("");
  };

  const comprarBem = (marketAsset: Omit<Asset, 'id' | 'hiredServices' | 'utilities' | 'marketingCampaigns'>) => {
    if (game.balance >= marketAsset.price) {
      setBuyingAsset(marketAsset as any);
      setNewAssetName(marketAsset.name);
    } else {
      notify("Saldo insuficiente para esta aquisição.", 'error');
    }
  };

  const tomarEmprestimo = (valor: number) => {
    const totalToPay = valor * (1 + LOAN_INTEREST);
    const monthlyPayment = totalToPay / 12; // 12 months loan

    const newLoan: Loan = {
      id: crypto.randomUUID(),
      amount: valor,
      totalToPay,
      remainingPay: totalToPay,
      monthlyPayment
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'loan',
      amount: valor,
      timestamp: Date.now(),
      description: `Empréstimo Bancário: R$ ${valor.toLocaleString()}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance + valor,
      loans: [...prev.loans, newLoan],
      history: [newTransaction, ...prev.history]
    }));
    notify(`Empréstimo de R$ ${valor.toLocaleString()} aprovado!`, 'success');
  };

  const tomarEmprestimoComGarantia = (assetId: string) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    // Check if already has a loan with this collateral
    if (game.loans.some(l => l.collateralAssetId === assetId)) {
      notify("Este ativo já está sendo usado como garantia.", 'error');
      return;
    }

    // Loan amount is 70% of asset price
    const valor = Math.floor(asset.price * 0.7);
    const interest = LOAN_INTEREST * 0.8; // Lower interest for collateralized loans
    const totalToPay = valor * (1 + interest);
    const monthlyPayment = totalToPay / 24; // Longer term: 24 months

    const newLoan: Loan = {
      id: crypto.randomUUID(),
      amount: valor,
      totalToPay,
      remainingPay: totalToPay,
      monthlyPayment,
      collateralAssetId: assetId
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'loan',
      amount: valor,
      timestamp: Date.now(),
      description: `Crédito sobre Ativo: ${asset.customName || asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance + valor,
      loans: [...prev.loans, newLoan],
      history: [newTransaction, ...prev.history]
    }));

    notify(`Crédito de R$ ${valor.toLocaleString()} liberado sobre ${asset.customName || asset.name}!`, 'success');
  };

  const quitarEmprestimo = (loanId: string) => {
    const loan = game.loans.find(l => l.id === loanId);
    if (!loan) return;

    if (game.balance < loan.remainingPay) {
      notify("Saldo insuficiente para quitar o empréstimo.", 'error');
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'loan',
      amount: -loan.remainingPay,
      timestamp: Date.now(),
      description: `Quitação de Empréstimo: R$ ${loan.remainingPay.toLocaleString()}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - loan.remainingPay,
      loans: prev.loans.filter(l => l.id !== loanId),
      history: [newTransaction, ...prev.history]
    }));

    notify(`Empréstimo quitado com sucesso!`, 'success');
  };

  const contratarEmpregado = (marketEmployee: Omit<Employee, 'id' | 'hiredMonth'>) => {
    const newEmployee: Employee = {
      id: crypto.randomUUID(),
      ...marketEmployee,
      hiredMonth: game.month
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'hiring',
      amount: 0, // Hiring has no upfront cost, just salary
      timestamp: Date.now(),
      description: `Contratação: ${marketEmployee.name} (${marketEmployee.role})`
    };

    setGame(prev => ({
      ...prev,
      employees: [...prev.employees, newEmployee],
      history: [newTransaction, ...prev.history]
    }));
    notify(`${marketEmployee.name} contratado como ${marketEmployee.role}!`, 'success');
  };

  const iniciarVenda = (assetId: string) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    // Check if asset is collateral for any loan
    const isCollateral = game.loans.some(l => l.collateralAssetId === assetId);
    if (isCollateral) {
      notify("Este ativo está sendo usado como garantia de um empréstimo e não pode ser vendido.", 'error');
      return;
    }

    // Market valuation: 80% to 110% of original price
    const marketFactor = 0.8 + (Math.random() * 0.3);
    const salePrice = Math.floor(asset.price * marketFactor);
    
    setSellingAsset({ asset, valuation: salePrice });
  };

  const confirmarVenda = () => {
    if (!sellingAsset) return;
    const { asset, valuation } = sellingAsset;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'reward',
      amount: valuation,
      timestamp: Date.now(),
      description: `Venda de Ativo: ${asset.customName || asset.name} (${asset.category})`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance + valuation,
      portfolio: prev.portfolio.filter(a => a.id !== asset.id),
      history: [newTransaction, ...prev.history],
      currentView: 'portfolio',
      selectedAssetId: null
    }));

    setSellingAsset(null);
    notify(`${asset.customName || asset.name} vendido por R$ ${valuation.toLocaleString()}!`, 'success');
  };

  const realizarUpgrade = (assetId: string, upgradeId: string) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    const upgrade = asset.upgrades.find(u => u.id === upgradeId);
    if (!upgrade || upgrade.unlocked) return;

    if (game.balance < upgrade.cost) {
      notify("Saldo insuficiente para este upgrade.", 'error');
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'upgrade',
      amount: -upgrade.cost,
      timestamp: Date.now(),
      description: `Upgrade: ${upgrade.name} em ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - upgrade.cost,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return {
            ...a,
            passiveIncome: a.passiveIncome + upgrade.incomeBonus,
            upgrades: a.upgrades.map(u => u.id === upgradeId ? { ...u, unlocked: true } : u)
          };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    // Update local state if modal is open
    if (game.selectedAssetId === assetId) {
      // No need to update local state anymore as we use game.portfolio
    }

    notify(`Upgrade ${upgrade.name} realizado com sucesso!`, 'success');
  };

  const aumentarVagas = (assetId: string) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    const cost = asset.price * 0.1;
    if (game.balance < cost) {
      notify("Saldo insuficiente para expandir vagas.", 'error');
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'upgrade',
      amount: -cost,
      timestamp: Date.now(),
      description: `Expansão de Vagas em ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - cost,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return { ...a, maxEmployees: a.maxEmployees + 5 };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    if (game.selectedAssetId === assetId) {
      // No need to update local state anymore
    }

    notify("Capacidade de funcionários aumentada!", 'success');
  };

  const contratarStaffLocal = (assetId: string, roleData: { role: string, salary: number, bonus: number }) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    if (asset.staff.length >= asset.maxEmployees) {
      notify("Capacidade máxima de funcionários atingida!", 'error');
      return;
    }

    const newStaff: StaffMember = {
      id: crypto.randomUUID(),
      name: generateStaffName(),
      role: roleData.role,
      salary: roleData.salary,
      incomeBonus: roleData.bonus,
      onVacation: false,
      hiredMonth: game.month
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'hiring',
      amount: 0,
      timestamp: Date.now(),
      description: `Contratação Local: ${roleData.role} (${newStaff.name}) em ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return { 
            ...a, 
            staff: [...a.staff, newStaff],
            hrPolicy: a.hrPolicy || {
              mealVoucher: false,
              foodVoucher: false,
              transportVoucher: false,
              bonusPercentage: 0
            }
          };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    updateMissionProgress('staff', 1);
    notify(`${roleData.role} (${newStaff.name}) contratado para ${asset.name}!`, 'success');
  };

  const demitirStaffLocal = (assetId: string, staffId: string, comDireitos: boolean = false) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    const staffMember = asset.staff.find(s => s.id === staffId);
    if (!staffMember) return;

    const hrPolicy = asset.hrPolicy || { mealVoucher: false, foodVoucher: false, transportVoucher: false, bonusPercentage: 0 };

    // Severance pay (Rescisão)
    // 1. Proportional 13th
    const startOfCurrentYear = Math.floor((game.month - 1) / 12) * 12 + 1;
    const monthsWorkedInYear = Math.max(0, game.month - Math.max(startOfCurrentYear, staffMember.hiredMonth) + 1);
    const proportional13th = (staffMember.salary / 12) * monthsWorkedInYear;

    // 2. Proportional Vacation (Férias Proporcionais + 1/3)
    const proportionalVacation = ((staffMember.salary / 12) * monthsWorkedInYear) * 1.33;

    // 3. Notice and Fine (Aviso Prévio e Multa FGTS)
    let noticeAndFine = 0;
    if (comDireitos) {
      const notice = staffMember.salary; // 1 month notice
      const totalMonthsWorked = Math.max(1, game.month - staffMember.hiredMonth + 1);
      const fgtsFine = (staffMember.salary * 0.08 * totalMonthsWorked) * 0.4; // 40% of 8% of total salaries
      noticeAndFine = notice + fgtsFine;
    }

    // 4. Proportional Bonus (from HR Policy)
    const bonusAmount = (staffMember.salary * (hrPolicy.bonusPercentage / 100));
    const proportionalBonus = (bonusAmount / 12) * monthsWorkedInYear;
    
    let cost = 0;
    if (comDireitos) {
      cost = proportional13th + proportionalVacation + noticeAndFine + proportionalBonus;
    } else {
      // Just Cause: Only the current month's salary (proportional to days worked, let's say 20%)
      cost = staffMember.salary * 0.2; 
    }

    cost = Math.floor(cost);
    
    if (game.balance < cost) {
      notify(`Saldo insuficiente para pagar a rescisão de R$ ${cost.toLocaleString()}.`, 'error');
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'dismissal',
      amount: -cost,
      timestamp: Date.now(),
      description: `Demissão (${comDireitos ? 'Com Direitos' : 'Justa Causa'}): ${staffMember.role} (${staffMember.name}) de ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - cost,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return { ...a, staff: a.staff.filter(s => s.id !== staffId) };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    notify(`${staffMember.name} foi demitido (${comDireitos ? 'Com Direitos' : 'Justa Causa'}). Rescisão paga: R$ ${cost.toLocaleString()}`, 'info');
  };

  const darFeriasStaffLocal = (assetId: string, staffId: string) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    const staffMember = asset.staff.find(s => s.id === staffId);
    if (!staffMember || staffMember.onVacation) return;

    // Vacation pay (1/3 bonus)
    const cost = staffMember.salary / 3;
    if (game.balance < cost) {
      notify("Saldo insuficiente para pagar o terço de férias.", 'error');
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'hiring',
      amount: -cost,
      timestamp: Date.now(),
      description: `Férias: ${staffMember.name} em ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - cost,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return {
            ...a,
            staff: a.staff.map(s => s.id === staffId ? { ...s, onVacation: true, vacationEndMonth: prev.month + 1 } : s)
          };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    notify(`${staffMember.name} entrou em férias. Bônus de 1/3 pago: R$ ${cost.toLocaleString()}`, 'success');
  };

  const updateMissionProgress = (type: Mission['type'], value: number, isAbsolute: boolean = false) => {
    setGame(prev => ({
      ...prev,
      missions: prev.missions.map(m => {
        if (m.type === type && !m.completed) {
          const newCurrent = isAbsolute ? value : m.current + value;
          const completed = newCurrent >= m.target;
          return { ...m, current: newCurrent, completed };
        }
        return m;
      })
    }));
  };

  const claimMissionReward = (missionId: string) => {
    const mission = game.missions.find(m => m.id === missionId);
    if (!mission || !mission.completed || mission.claimed) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'reward',
      amount: mission.reward,
      timestamp: Date.now(),
      description: `Recompensa de Missão: ${mission.title}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance + mission.reward,
      missions: prev.missions.map(m => m.id === missionId ? { ...m, claimed: true } : m),
      history: [newTransaction, ...prev.history]
    }));

    notify(`Recompensa de R$ ${mission.reward.toLocaleString()} resgatada!`, 'success');
  };

  const pagarBonusStaffLocal = (assetId: string, staffId: string, amount: number) => {
    if (game.balance < amount) {
      notify("Saldo insuficiente para pagar bônus.", 'error');
      return;
    }

    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    const staffMember = asset.staff.find(s => s.id === staffId);
    if (!staffMember) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'hiring',
      amount: -amount,
      timestamp: Date.now(),
      description: `Bônus: ${staffMember.name} em ${asset.name}`
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance - amount,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return {
            ...a,
            staff: a.staff.map(s => s.id === staffId ? { ...s, lastBonus: amount } : s)
          };
        }
        return a;
      }),
      history: [newTransaction, ...prev.history]
    }));

    notify(`Bônus de R$ ${amount.toLocaleString()} pago para ${staffMember.name}!`, 'success');
  };

  const atualizarHrPolicy = (assetId: string, policy: Asset['hrPolicy']) => {
    setGame(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(a => {
        if (a.id === assetId) {
          return { ...a, hrPolicy: policy };
        }
        return a;
      })
    }));
    notify("Política de RH atualizada!", 'success');
  };

  const editarNomeAtivo = (assetId: string, novoNome: string) => {
    setGame(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(a => a.id === assetId ? { ...a, customName: novoNome } : a)
    }));
  };

  const contratarServico = (assetId: string, service: Omit<HiredService, 'id'>) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    if (asset.hiredServices.some(s => s.category === service.category)) {
      notify("Este serviço já está contratado para esta empresa.", 'info');
      return;
    }

    const newService: HiredService = {
      id: crypto.randomUUID(),
      ...service
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'service',
      amount: 0,
      timestamp: Date.now(),
      description: `Serviço Contratado: ${service.name} para ${asset.customName || asset.name}`
    };

    setGame(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(a => a.id === assetId ? { ...a, hiredServices: [...a.hiredServices, newService] } : a),
      history: [newTransaction, ...prev.history]
    }));
    notify(`${service.name} contratado com sucesso!`, 'success');
  };

  const contratarMarketing = (assetId: string, campaign: Omit<MarketingCampaign, 'id' | 'active'>) => {
    const asset = game.portfolio.find(a => a.id === assetId);
    if (!asset) return;

    if (asset.marketingCampaigns.some(c => c.name === campaign.name)) {
      notify("Esta campanha já está ativa para esta empresa.", 'info');
      return;
    }

    const newCampaign: MarketingCampaign = {
      id: crypto.randomUUID(),
      ...campaign,
      active: true
    };

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'marketing',
      amount: 0, // Cost is monthly
      timestamp: Date.now(),
      description: `Campanha Iniciada: ${campaign.name} para ${asset.customName || asset.name}`
    };

    setGame(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(a => a.id === assetId ? { ...a, marketingCampaigns: [...a.marketingCampaigns, newCampaign] } : a),
      history: [newTransaction, ...prev.history]
    }));
    notify(`Campanha ${campaign.name} iniciada!`, 'success');
  };

  const categoryMultipliers: Record<string, number> = {
    'real-estate': 1,
    'luxury': 1,
    'business': 1,
    'vehicle': 1,
    'bank': 1
  };

  game.employees.forEach(emp => {
    if (emp.benefit.category === 'all') {
      Object.keys(categoryMultipliers).forEach(cat => {
        categoryMultipliers[cat] *= emp.benefit.multiplier;
      });
    } else {
      categoryMultipliers[emp.benefit.category] *= emp.benefit.multiplier;
    }
  });

  const balancoMensal = () => {
    let totalPassiveIncome = 0;
    let totalSalaries = 0;
    let totalUtilities = 0;
    let totalServices = 0;
    let totalMarketing = 0;
    let totalNewCustomers = 0;

    const is13thMonth = game.month > 0 && game.month % 12 === 0;

    const updatedPortfolio = game.portfolio.map(asset => {
      const multiplier = categoryMultipliers[asset.category] || 1;
      
      // HR Policy Costs
      const hrPolicy = asset.hrPolicy || { mealVoucher: false, foodVoucher: false, transportVoucher: false, bonusPercentage: 0 };
      let monthlyHrCosts = 0;
      
      const activeStaff = asset.staff.filter(s => {
        if (s.onVacation) {
          if (s.vacationEndMonth && game.month >= s.vacationEndMonth) {
            return true;
          }
          return false;
        }
        return true;
      });

      asset.staff.forEach(s => {
        if (hrPolicy.mealVoucher) monthlyHrCosts += 800;
        if (hrPolicy.foodVoucher) monthlyHrCosts += 600;
        if (hrPolicy.transportVoucher) monthlyHrCosts += 300;
      });

      const staffBonus = activeStaff.reduce((sum, s) => sum + s.incomeBonus, 0);
      
      // 13th Salary logic: paid in month 12, 24, 36...
      const baseSalaries = asset.staff.reduce((sum, s) => sum + s.salary, 0);
      
      let total13thSalary = 0;
      if (is13thMonth) {
        const startOfYear = game.month - 11;
        asset.staff.forEach(s => {
          const monthsWorkedInYear = Math.max(0, game.month - Math.max(startOfYear, s.hiredMonth) + 1);
          total13thSalary += (s.salary / 12) * monthsWorkedInYear;
        });
      }

      const staffSalaries = baseSalaries + total13thSalary + monthlyHrCosts;

      // Service Multipliers
      const serviceMultiplier = asset.hiredServices.reduce((acc, s) => acc * s.incomeMultiplier, 1);

      // Marketing Bonus
      const marketingFlowBonus = asset.marketingCampaigns.reduce((sum, c) => sum + c.flowBonus, 0);

      // Customer Simulation
      const marketingUpgrade = asset.upgrades.find(u => u.name === 'Marketing Digital' || u.name === 'Marketing Agressivo' || u.name === 'Agências Premium');
      const flowMultiplier = (marketingUpgrade?.unlocked ? 1.5 : 1) * (asset.hiredServices.some(s => s.category === 'ecommerce' || s.category === 'app') ? 1.3 : 1);
      const currentFlow = Math.floor((asset.customerFlow + marketingFlowBonus) * flowMultiplier);
      
      // Conversion based on staff (Vendedores, Gerentes, etc)
      const salesStaff = activeStaff.filter(s => s.role === 'Vendedor' || s.role === 'Gerente de Contas' || s.role === 'Corretor de Imóveis');
      const conversionRate = 0.05 + (salesStaff.length * 0.02); // 5% base + 2% per sales staff
      
      const activeCustomers = Math.floor(currentFlow * conversionRate);
      totalNewCustomers += activeCustomers;

      // Category Specific Action Value
      let actionValue = 0;
      switch(asset.category) {
        case 'bank': actionValue = 5000; break; // Interest per loan
        case 'business': actionValue = 200; break; // Profit per service
        case 'vehicle': actionValue = 800; break; // Profit per rental/sale
        case 'real-estate': actionValue = 100; break; // Extra per tenant
        default: actionValue = 0;
      }

      const extraRevenue = activeCustomers * actionValue;
      const monthlyIncome = ((asset.passiveIncome * multiplier) + staffBonus + extraRevenue) * serviceMultiplier;

      const monthlyUtilities = asset.utilities.water + asset.utilities.electricity;
      const monthlyServices = asset.hiredServices.reduce((sum, s) => sum + s.cost, 0);
      const monthlyMarketing = asset.marketingCampaigns.reduce((sum, c) => sum + c.cost, 0);

      totalPassiveIncome += monthlyIncome;
      totalSalaries += staffSalaries;
      totalUtilities += monthlyUtilities;
      totalServices += monthlyServices;
      totalMarketing += monthlyMarketing;

      return {
        ...asset,
        staff: asset.staff.map(s => {
          if (s.onVacation && s.vacationEndMonth && game.month >= s.vacationEndMonth) {
            return { ...s, onVacation: false };
          }
          return s;
        }),
        stats: {
          totalCustomers: asset.stats.totalCustomers + activeCustomers,
          totalRevenue: asset.stats.totalRevenue + monthlyIncome,
          specificActions: asset.stats.specificActions + activeCustomers
        }
      };
    });
    
    // Process loans
    let totalLoanPayments = 0;
    const updatedLoans = game.loans.map(loan => {
      const payment = Math.min(loan.monthlyPayment, loan.remainingPay);
      totalLoanPayments += payment;
      return {
        ...loan,
        remainingPay: loan.remainingPay - payment
      };
    }).filter(loan => loan.remainingPay > 0);

    // Global salaries
    let totalGlobal13thSalary = 0;
    if (is13thMonth) {
      const startOfYear = game.month - 11;
      game.employees.forEach(emp => {
        const monthsWorkedInYear = Math.max(0, game.month - Math.max(startOfYear, emp.hiredMonth) + 1);
        totalGlobal13thSalary += (emp.salary / 12) * monthsWorkedInYear;
      });
    }

    const globalSalaries = game.employees.reduce((sum, emp) => sum + emp.salary, 0) + totalGlobal13thSalary;
    totalSalaries += globalSalaries;

    const netCashFlow = totalPassiveIncome - totalLoanPayments - totalSalaries - totalUtilities - totalServices - totalMarketing;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: 'monthly_report',
      amount: netCashFlow,
      timestamp: Date.now(),
      description: `Relatório Mensal - Mês ${game.month}`,
      details: {
        passiveIncome: totalPassiveIncome,
        loanPayments: totalLoanPayments,
        salaries: totalSalaries,
        utilities: totalUtilities,
        services: totalServices,
        marketing: totalMarketing,
        netCashFlow
      }
    };

    setGame(prev => ({
      ...prev,
      balance: prev.balance + netCashFlow,
      month: prev.month + 1,
      loans: updatedLoans,
      portfolio: updatedPortfolio,
      history: [newTransaction, ...prev.history]
    }));

    updateMissionProgress('month', game.month + 1, true);
    if (is13thMonth) {
      notify(`Mês ${game.month} finalizado. 13º Salário pago proporcionalmente a todos os funcionários!`, 'info');
    }
    notify(`Mês ${game.month} finalizado. ${totalNewCustomers} novos clientes atendidos!`, 'success');
  };

  const totalPassiveIncome = game.portfolio.reduce((sum, asset) => {
    const multiplier = categoryMultipliers[asset.category] || 1;
    const staffBonus = asset.staff.reduce((sSum, s) => sSum + s.incomeBonus, 0);
    const serviceMultiplier = asset.hiredServices.reduce((acc, s) => acc * s.incomeMultiplier, 1);
    
    // Projected Customer Revenue
    const marketingUpgrade = asset.upgrades.find(u => u.name === 'Marketing Digital' || u.name === 'Marketing Agressivo' || u.name === 'Agências Premium');
    const flowMultiplier = (marketingUpgrade?.unlocked ? 1.5 : 1) * (asset.hiredServices.some(s => s.category === 'ecommerce' || s.category === 'app') ? 1.3 : 1);
    const currentFlow = Math.floor(asset.customerFlow * flowMultiplier);
    const salesStaff = asset.staff.filter(s => s.role === 'Vendedor' || s.role === 'Gerente de Contas' || s.role === 'Corretor de Imóveis');
    const conversionRate = 0.05 + (salesStaff.length * 0.02);
    const activeCustomers = Math.floor(currentFlow * conversionRate);
    
    let actionValue = 0;
    switch(asset.category) {
      case 'bank': actionValue = 5000; break;
      case 'business': actionValue = 200; break;
      case 'vehicle': actionValue = 800; break;
      case 'real-estate': actionValue = 100; break;
      default: actionValue = 0;
    }
    
    const extraRevenue = activeCustomers * actionValue;
    return sum + ((asset.passiveIncome * multiplier) + staffBonus + extraRevenue) * serviceMultiplier;
  }, 0);

  const totalUtilities = game.portfolio.reduce((sum, asset) => sum + asset.utilities.water + asset.utilities.electricity, 0);
  const totalServices = game.portfolio.reduce((sum, asset) => sum + asset.hiredServices.reduce((sSum, s) => sSum + s.cost, 0), 0);

  const totalLoanPayments = game.loans.reduce((sum, loan) => sum + loan.monthlyPayment, 0);
  const totalSalaries = game.employees.reduce((sum, emp) => sum + emp.salary, 0) + 
                       game.portfolio.reduce((sum, asset) => sum + asset.staff.reduce((sSum, s) => sSum + s.salary, 0), 0);
  const netMonthlyIncome = totalPassiveIncome - totalLoanPayments - totalSalaries - totalUtilities - totalServices;
  const setView = (view: GameState['currentView'], assetId: string | null = null) => {
    setGame(prev => ({ ...prev, currentView: view, selectedAssetId: assetId }));
  };

  const totalAssetValue = game.portfolio.reduce((sum, a) => sum + a.price, 0);
  const selectedAsset = game.portfolio.find(a => a.id === game.selectedAssetId) || null;
  const netWorth = game.balance + totalAssetValue - game.loans.reduce((sum, l) => sum + l.remainingPay, 0);

  const getCategoryIcon = (category: Asset['category'] | 'all') => {
    switch (category) {
      case 'real-estate': return <Home className="w-5 h-5" />;
      case 'luxury': return <Ship className="w-5 h-5" />;
      case 'business': return <Briefcase className="w-5 h-5" />;
      case 'vehicle': return <Truck className="w-5 h-5" />;
      case 'bank': return <Landmark className="w-5 h-5" />;
      case 'all': return <Users className="w-5 h-5" />;
    }
  };

  if (!game.user && !hasSkippedLogin) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-[#12151c] border border-slate-800 rounded-[3rem] p-10 text-center shadow-2xl shadow-indigo-900/20"
        >
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-600/20 rotate-12">
            <Landmark className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic mb-4">Asset Tycoon</h1>
          <p className="text-slate-400 font-medium mb-10 leading-relaxed">
            Construa seu império, domine o mercado e suba no ranking global. Entre para salvar seu progresso.
          </p>
          
          <div className="space-y-4">
            <button 
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-black py-5 rounded-2xl transition-all active:scale-95"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg" alt="" className="w-5 h-5" />
              Entrar com Google
            </button>
            
            <button 
              onClick={() => setHasSkippedLogin(true)}
              className="w-full text-slate-500 hover:text-white font-bold text-xs uppercase tracking-widest py-4 transition-colors"
            >
              Continuar como Convidado
            </button>
          </div>
          
          <div className="mt-10 pt-10 border-t border-slate-800/50">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Versão 2.5.0 • Alpha</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c10] text-slate-200 font-sans p-4 md:p-8 selection:bg-emerald-500/30">
      <div className="max-w-7xl mx-auto">
        {/* Top Navigation / Stats */}
        <header className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex items-center gap-5 cursor-pointer" onClick={() => setView('home')}>
            <div className="p-4 bg-emerald-600 rounded-3xl shadow-2xl shadow-emerald-900/20 rotate-3">
              <Landmark className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">Asset Tycoon</h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">
                  Mês {game.month}
                </span>
                <span className="text-slate-500 text-xs font-bold uppercase tracking-tighter">Simulador de Investimentos</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 lg:max-w-3xl">
            <StatCard 
              label="Saldo Disponível" 
              value={`R$ ${game.balance.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`} 
              icon={<Wallet className="w-4 h-4 text-emerald-400" />}
              color="emerald"
            />
            <StatCard 
              label="Patrimônio Líquido" 
              value={`R$ ${netWorth.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`} 
              icon={<PieChart className="w-4 h-4 text-indigo-400" />}
              color="indigo"
            />
            <StatCard 
              label="Fluxo Mensal" 
              value={`R$ ${netMonthlyIncome.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`} 
              icon={netMonthlyIncome >= 0 ? <TrendingUp className="w-4 h-4 text-emerald-400" /> : <TrendingDown className="w-4 h-4 text-rose-400" />}
              color={netMonthlyIncome >= 0 ? "emerald" : "rose"}
            />
            <button 
              onClick={balancoMensal}
              className="bg-white text-black hover:bg-emerald-400 transition-all font-black text-xs uppercase tracking-widest rounded-2xl flex flex-col items-center justify-center gap-1 group active:scale-95 shadow-xl shadow-white/5"
            >
              <ArrowRightCircle className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              Próximo Mês
            </button>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-4 mb-8 bg-slate-900/50 p-2 rounded-3xl border border-slate-800 w-fit overflow-x-auto max-w-full">
          <NavButton active={game.currentView === 'home'} onClick={() => setView('home')} icon={<Home className="w-4 h-4" />} label="Início" />
          <NavButton active={game.currentView === 'market'} onClick={() => setView('market')} icon={<ShoppingCart className="w-4 h-4" />} label="Mercado" />
          <NavButton active={game.currentView === 'portfolio'} onClick={() => setView('portfolio')} icon={<Briefcase className="w-4 h-4" />} label="Empresas" />
          <NavButton active={game.currentView === 'missions'} onClick={() => setView('missions')} icon={<Target className="w-4 h-4" />} label="Missões" />
          <NavButton active={game.currentView === 'ranking'} onClick={() => setView('ranking')} icon={<Trophy className="w-4 h-4" />} label="Ranking" />
          
          <div className="ml-auto flex items-center gap-4 px-4">
            {game.user ? (
              <div className="flex items-center gap-3">
                <img src={game.user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-slate-700" />
                <button onClick={logout} className="text-slate-500 hover:text-rose-400 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button onClick={signInWithGoogle} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                <LogIn className="w-4 h-4" /> Entrar
              </button>
            )}
          </div>
        </nav>

        {/* Notifications */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -40, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, scale: 0.95, filter: 'blur(10px)' }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              onClick={() => setNotification(null)}
              className={`fixed top-8 right-8 z-50 p-5 rounded-[2rem] border-2 flex items-center gap-4 shadow-2xl max-w-md cursor-pointer group backdrop-blur-xl ${
                notification.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                  : notification.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20'
              } transition-colors`}
            >
              <div className={`p-2 rounded-xl ${
                notification.type === 'success' ? 'bg-emerald-500/20' :
                notification.type === 'error' ? 'bg-rose-500/20' : 'bg-indigo-500/20'
              }`}>
                {notification.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : 
                 notification.type === 'error' ? <AlertCircle className="w-6 h-6" /> :
                 <Users2 className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <p className="font-black text-sm uppercase tracking-tight leading-tight">{notification.message}</p>
                <p className="text-[9px] font-bold uppercase tracking-widest opacity-50 mt-1">Clique para fechar</p>
              </div>
              <motion.div 
                whileHover={{ rotate: 90 }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main>
          {game.currentView === 'home' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-[2.5rem] p-8 relative overflow-hidden">
                  <div className="relative z-10">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic mb-4">Bem-vindo ao seu Império</h2>
                    <p className="text-slate-400 text-sm mb-8 max-w-xl font-medium leading-relaxed">
                      Você tem <span className="text-white font-bold">R$ {game.balance.toLocaleString()}</span> disponíveis. Comece adquirindo ativos no mercado ou gerencie suas empresas atuais para aumentar seu fluxo de caixa mensal.
                    </p>
                    <div className="flex gap-4">
                      <button onClick={() => setView('market')} className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest px-8 py-4 rounded-2xl transition-all active:scale-95">Ir para o Mercado</button>
                      <button onClick={() => setView('portfolio')} className="bg-slate-800 hover:bg-slate-700 text-white font-black text-xs uppercase tracking-widest px-8 py-4 rounded-2xl transition-all active:scale-95">Minhas Empresas</button>
                    </div>
                  </div>
                </section>

                {/* Last Report Summary */}
                {game.history.find(h => h.type === 'monthly_report') && (
                  <section className="bg-[#12151c] border border-slate-800 rounded-[2.5rem] p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                        <PieChart className="w-6 h-6 text-emerald-500" /> Último Relatório Mensal
                      </h2>
                      <button 
                        onClick={() => setShowReport(true)}
                        className="text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:underline"
                      >
                        Ver Detalhes
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Receita</p>
                        <p className="text-sm font-black text-emerald-400">+R$ {game.history.find(h => h.type === 'monthly_report')?.details?.passiveIncome?.toLocaleString()}</p>
                      </div>
                      <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Salários</p>
                        <p className="text-sm font-black text-rose-400">-R$ {game.history.find(h => h.type === 'monthly_report')?.details?.salaries?.toLocaleString()}</p>
                      </div>
                      <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Faturas</p>
                        <p className="text-sm font-black text-rose-400">-R$ {game.history.find(h => h.type === 'monthly_report')?.details?.utilities?.toLocaleString()}</p>
                      </div>
                      <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Serviços</p>
                        <p className="text-sm font-black text-rose-400">-R$ {game.history.find(h => h.type === 'monthly_report')?.details?.services?.toLocaleString()}</p>
                      </div>
                    </div>
                  </section>
                )}

                <section>
                  <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic mb-6">
                    <History className="w-6 h-6 text-indigo-500" /> Atividades Recentes
                  </h2>
                  <div className="bg-[#12151c] border border-slate-800 rounded-[2rem] p-6 space-y-4">
                    {game.history.slice(0, 10).map(item => (
                      <div key={item.id} className="flex items-start gap-4 pb-4 border-b border-slate-800/50 last:border-0">
                        <div className={`mt-1 p-2 rounded-xl ${
                          item.type === 'purchase' ? 'bg-rose-500/10 text-rose-500' : 
                          item.type === 'monthly_report' ? 'bg-emerald-500/10 text-emerald-500' : 
                          'bg-indigo-500/10 text-indigo-500'
                        }`}>
                          {item.type === 'purchase' ? <TrendingDown className="w-4 h-4" /> : 
                           item.type === 'monthly_report' ? <TrendingUp className="w-4 h-4" /> : 
                           <Landmark className="w-4 h-4" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-black text-white uppercase tracking-tight">{item.description}</p>
                            <span className={`text-sm font-black ${item.amount >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {item.amount >= 0 ? '+' : ''}R$ {item.amount.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase">
                            {new Date(item.timestamp).toLocaleString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-4 space-y-8">
                <div className="bg-[#12151c] border border-slate-800 rounded-[2rem] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Target className="w-4 h-4 text-emerald-400" /> Missões Ativas
                    </h3>
                    <button onClick={() => setView('missions')} className="text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:underline">Ver Todas</button>
                  </div>
                  <div className="space-y-4">
                    {game.missions.filter(m => !m.claimed).slice(0, 3).map(m => (
                      <div key={m.id} className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-white uppercase truncate max-w-[150px]">{m.title}</span>
                          <span className={m.completed ? 'text-emerald-400' : 'text-slate-500'}>{m.current}/{m.target}</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-500 ${m.completed ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, (m.current / m.target) * 100)}%` }}></div>
                        </div>
                      </div>
                    ))}
                    {game.missions.filter(m => !m.claimed).length === 0 && <p className="text-center text-slate-600 text-[10px] font-bold uppercase py-4">Todas as missões concluídas!</p>}
                  </div>
                </div>

                <div className="bg-[#12151c] border border-slate-800 rounded-[2rem] p-6">
                  <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <Users className="w-4 h-4" /> RH Global
                  </h3>
                  <div className="space-y-4">
                    {game.employees.map(emp => (
                      <div key={emp.id} className="bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-black text-white uppercase tracking-tight">{emp.name}</p>
                          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{emp.role}</p>
                        </div>
                        <p className="text-[10px] font-black text-rose-400">-R$ {emp.salary.toLocaleString()}</p>
                      </div>
                    ))}
                    {game.employees.length === 0 && <p className="text-center text-slate-600 text-[10px] font-bold uppercase py-4">Nenhum especialista global</p>}
                  </div>
                </div>

                <div className="bg-[#12151c] border border-slate-800 rounded-[2rem] p-6">
                  <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <Landmark className="w-4 h-4" /> Empréstimos Ativos
                  </h3>
                  <div className="space-y-4">
                    {game.loans.map(loan => {
                      const collateral = game.portfolio.find(a => a.id === loan.collateralAssetId);
                      return (
                        <div key={loan.id} className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-[10px] font-black text-white uppercase tracking-tight">
                                {collateral ? `Crédito: ${collateral.customName || collateral.name}` : 'Empréstimo Bancário'}
                              </p>
                              <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                                Parcela: R$ {loan.monthlyPayment.toLocaleString()}/mês
                              </p>
                            </div>
                            <button 
                              onClick={() => quitarEmprestimo(loan.id)}
                              className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[8px] font-black uppercase tracking-widest rounded-lg transition-all"
                            >
                              Quitar
                            </button>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[9px] font-bold">
                              <span className="text-slate-500 uppercase">Restante</span>
                              <span className="text-rose-400">R$ {loan.remainingPay.toLocaleString()}</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-rose-500 h-full transition-all duration-500" style={{ width: `${(loan.remainingPay / loan.totalToPay) * 100}%` }}></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {game.loans.length === 0 && <p className="text-center text-slate-600 text-[10px] font-bold uppercase py-4">Nenhum empréstimo ativo</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {game.currentView === 'missions' && (
            <div className="space-y-8">
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-black text-white flex items-center gap-4 uppercase tracking-tighter italic">
                    <Target className="w-8 h-8 text-emerald-500" /> Central de Objetivos
                  </h2>
                  <p className="text-slate-500 text-sm font-medium mt-2 uppercase tracking-widest">Cumpra metas para desbloquear recompensas exclusivas</p>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {game.missions.map(mission => (
                  <div key={mission.id} className={`bg-[#12151c] border rounded-[2.5rem] p-8 transition-all ${mission.completed && !mission.claimed ? 'border-emerald-500/50 shadow-2xl shadow-emerald-500/10' : 'border-slate-800'}`}>
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-3 rounded-2xl ${mission.completed ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                        {mission.completed ? <CheckCircle2 className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Recompensa</p>
                        <p className="text-lg font-black text-emerald-400">R$ {mission.reward.toLocaleString()}</p>
                      </div>
                    </div>

                    <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2 italic">{mission.title}</h3>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6">{mission.description}</p>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                        <span className="text-slate-500">Progresso</span>
                        <span className={mission.completed ? 'text-emerald-400' : 'text-white'}>{mission.current.toLocaleString()} / {mission.target.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${mission.completed ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, (mission.current / mission.target) * 100)}%` }}></div>
                      </div>
                    </div>

                    {mission.completed && !mission.claimed && (
                      <button 
                        onClick={() => claimMissionReward(mission.id)}
                        className="w-full mt-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-900/20"
                      >
                        <Gift className="w-4 h-4" /> Resgatar Recompensa
                      </button>
                    )}

                    {mission.claimed && (
                      <div className="w-full mt-8 bg-slate-800/50 text-slate-500 font-black text-xs uppercase tracking-widest py-4 rounded-2xl flex items-center justify-center gap-2 border border-slate-700">
                        <CheckCircle2 className="w-4 h-4" /> Recompensa Coletada
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {game.currentView === 'market' && (
            <div className="space-y-10">
              <section>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                    <DollarSign className="w-6 h-6 text-emerald-500" /> Mercado de Ativos
                  </h2>
                  <div className="flex bg-slate-900/50 p-1 rounded-2xl border border-slate-800">
                    <button 
                      onClick={() => setMarketTab('goods')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${marketTab === 'goods' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      Bens e Imóveis
                    </button>
                    <button 
                      onClick={() => setMarketTab('companies')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${marketTab === 'companies' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      Empresas
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {MARKET_ASSETS.filter(a => a.marketType === (marketTab === 'goods' ? 'good' : 'company')).map((asset, idx) => (
                    <AssetCard 
                      key={idx} 
                      asset={asset} 
                      onBuy={() => comprarBem(asset as any)} 
                      canAfford={game.balance >= asset.price}
                      icon={getCategoryIcon(asset.category)}
                    />
                  ))}
                </div>
              </section>

              {marketTab === 'companies' && (
                <section className="bg-emerald-600/5 border border-emerald-500/10 rounded-[3rem] p-10">
                  <div className="flex items-center gap-3 mb-8">
                    <Zap className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Personalizar Negócio</h2>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Fundar uma empresa do zero de acordo com o mercado</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {CUSTOM_MARKET_OPTIONS.map((option, idx) => (
                      <div key={idx} className="bg-[#12151c] border border-slate-800 p-6 rounded-[2rem] hover:border-emerald-500/30 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-slate-800 rounded-xl text-slate-400 group-hover:text-emerald-400 transition-colors">
                            {getCategoryIcon(option.category)}
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Investimento</p>
                            <p className="text-sm font-black text-white">R$ {option.price.toLocaleString()}</p>
                          </div>
                        </div>
                        <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">{option.name}</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-6">Retorno Estimado: <span className="text-emerald-400">R$ {option.passiveIncome.toLocaleString()}/mês</span></p>
                        <button 
                          onClick={() => comprarBem({...option, marketType: 'company'} as any)}
                          disabled={game.balance < option.price}
                          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95"
                        >
                          Fundar Empresa
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-[2.5rem] p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Landmark className="w-6 h-6 text-indigo-400" />
                  <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Banco Central</h2>
                </div>
                <div className="flex flex-wrap gap-4">
                  {[50000, 200000, 1000000, 5000000].map(amount => (
                    <button key={amount} onClick={() => tomarEmprestimo(amount)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-widest px-8 py-5 rounded-2xl transition-all active:scale-95 shadow-lg shadow-indigo-900/20">
                      R$ {amount.toLocaleString()}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                    <UserPlus className="w-6 h-6 text-indigo-500" /> Contratar Especialistas
                  </h2>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Especialistas Globais</p>
                </div>
                
                <div className="bg-[#12151c] border border-slate-800 rounded-[2.5rem] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/50">
                          <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Especialista</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Salário Mensal</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Bônus</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Benefício</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {AVAILABLE_EMPLOYEES.map((emp, idx) => {
                          const isHired = game.employees.some(e => e.role === emp.role);
                          return (
                            <tr key={idx} className="group hover:bg-slate-800/20 transition-colors">
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                  <div className={`p-3 rounded-2xl transition-all duration-300 ${isHired ? 'bg-indigo-600/20 text-indigo-400' : 'bg-slate-800 text-slate-500 group-hover:bg-indigo-500 group-hover:text-white'}`}>
                                    <Users className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-white uppercase tracking-tight">{emp.role}</p>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{emp.name}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <p className="text-sm font-black text-rose-400 uppercase tracking-tight">R$ {emp.salary.toLocaleString()}</p>
                              </td>
                              <td className="px-8 py-6">
                                <p className="text-sm font-black text-emerald-400 uppercase tracking-tight">+{Math.round((emp.benefit.multiplier - 1) * 100)}%</p>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-slate-800 rounded-lg text-slate-400">
                                    {getCategoryIcon(emp.benefit.category)}
                                  </div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    {emp.benefit.category === 'all' ? 'Todos os Ativos' : emp.benefit.category}
                                  </p>
                                </div>
                              </td>
                              <td className="px-8 py-6 text-right">
                                <button 
                                  onClick={() => contratarEmpregado(emp)}
                                  disabled={isHired}
                                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                    isHired 
                                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20 active:scale-95'
                                  }`}
                                >
                                  {isHired ? 'Contratado' : 'Contratar'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          )}

          {game.currentView === 'portfolio' && (
            <div className="space-y-12">
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                    <Briefcase className="w-6 h-6 text-indigo-500" /> Suas Empresas
                  </h2>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{game.portfolio.filter(a => a.marketType === 'company').length} Ativos</p>
                </div>

                {game.portfolio.filter(a => a.marketType === 'company').length === 0 ? (
                  <div className="py-12 text-center border-2 border-dashed border-slate-800 rounded-[3rem] bg-slate-900/20">
                    <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Você ainda não possui empresas</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {game.portfolio.filter(a => a.marketType === 'company').map(asset => (
                      <div 
                        key={asset.id} 
                        onClick={() => setView('company-details', asset.id)}
                        className="bg-[#12151c] border border-slate-800 p-8 rounded-[2.5rem] group hover:border-indigo-500/50 transition-all cursor-pointer relative overflow-hidden"
                      >
                        <div className="relative z-10">
                          {game.loans.some(l => l.collateralAssetId === asset.id) && (
                            <div className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg shadow-lg rotate-3 z-20">
                              Garantia
                            </div>
                          )}
                          <div className="flex items-center justify-between mb-6">
                            <div className="p-4 bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-all">
                              {getCategoryIcon(asset.category)}
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Renda Mensal</p>
                              <p className="text-lg font-black text-emerald-400">R$ {asset.passiveIncome.toLocaleString()}</p>
                            </div>
                          </div>
                          <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">{asset.customName || asset.name}</h3>
                          <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-800">
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase">Equipe</p>
                              <p className="text-xs font-bold text-white">{asset.staff.length} / {asset.maxEmployees}</p>
                            </div>
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase">Clientes</p>
                              <p className="text-xs font-bold text-white">{asset.stats.totalCustomers}</p>
                            </div>
                          </div>
                        </div>
                        <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="w-6 h-6 text-indigo-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                    <Wallet className="w-6 h-6 text-emerald-500" /> Seus Bens e Imóveis
                  </h2>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{game.portfolio.filter(a => a.marketType === 'good').length} Ativos</p>
                </div>

                {game.portfolio.filter(a => a.marketType === 'good').length === 0 ? (
                  <div className="py-12 text-center border-2 border-dashed border-slate-800 rounded-[3rem] bg-slate-900/20">
                    <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Você ainda não possui bens pessoais</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {game.portfolio.filter(a => a.marketType === 'good').map(asset => (
                      <div 
                        key={asset.id} 
                        onClick={() => setView('company-details', asset.id)}
                        className="bg-[#12151c] border border-slate-800 p-8 rounded-[2.5rem] group hover:border-emerald-500/50 transition-all cursor-pointer relative overflow-hidden"
                      >
                        <div className="relative z-10">
                          {game.loans.some(l => l.collateralAssetId === asset.id) && (
                            <div className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg shadow-lg rotate-3 z-20">
                              Garantia
                            </div>
                          )}
                          <div className="flex items-center justify-between mb-6">
                            <div className="p-4 bg-slate-800 rounded-2xl text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 transition-all">
                              {getCategoryIcon(asset.category)}
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Custo/Renda</p>
                              <p className={`text-lg font-black ${asset.passiveIncome >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                R$ {asset.passiveIncome.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">{asset.customName || asset.name}</h3>
                          <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-800">
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase">Categoria</p>
                              <p className="text-xs font-bold text-white uppercase tracking-widest">{asset.category}</p>
                            </div>
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase">Valor de Mercado</p>
                              <p className="text-xs font-bold text-white">R$ {asset.price.toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                        <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="w-6 h-6 text-emerald-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {game.currentView === 'ranking' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                  <Trophy className="w-6 h-6 text-yellow-500" /> Ranking Global
                </h2>
                <div className="flex bg-slate-900/50 p-1 rounded-2xl border border-slate-800">
                  <button 
                    onClick={() => setRankingType('netWorth')}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${rankingType === 'netWorth' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Patrimônio
                  </button>
                  <button 
                    onClick={() => setRankingType('balance')}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${rankingType === 'balance' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Dinheiro
                  </button>
                </div>
              </div>

              <div className="bg-[#12151c] border border-slate-800 rounded-[2.5rem] overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-900/50 border-b border-slate-800">
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Posição</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Magnata</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                        {rankingType === 'netWorth' ? 'Patrimônio Total' : 'Dinheiro em Caixa'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {rankings.map((user, idx) => (
                      <tr key={user.uid} className={`group hover:bg-slate-800/20 transition-colors ${user.uid === game.user?.uid ? 'bg-indigo-600/5' : ''}`}>
                        <td className="px-8 py-6">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${
                            idx === 0 ? 'bg-yellow-500/20 text-yellow-500' :
                            idx === 1 ? 'bg-slate-300/20 text-slate-300' :
                            idx === 2 ? 'bg-orange-500/20 text-orange-500' :
                            'bg-slate-800 text-slate-500'
                          }`}>
                            {idx + 1}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <img src={user.photoURL || ''} alt="" className="w-10 h-10 rounded-2xl border border-slate-800" />
                            <div>
                              <p className="text-sm font-black text-white uppercase tracking-tight">{user.displayName || 'Magnata Anônimo'}</p>
                              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Mês {user.month || 1}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <p className={`text-lg font-black ${rankingType === 'netWorth' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                            R$ {(rankingType === 'netWorth' ? user.netWorth : user.balance).toLocaleString()}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {game.currentView === 'company-details' && selectedAsset && (
            <div className="space-y-8">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setView('portfolio')} className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl transition-all">
                  <X className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">{selectedAsset.customName || selectedAsset.name}</h2>
                    <button 
                      onClick={() => {
                        const novo = prompt("Novo nome para a empresa:", selectedAsset.customName || selectedAsset.name);
                        if (novo) editarNomeAtivo(selectedAsset.id, novo);
                      }}
                      className="p-2 hover:bg-slate-800 rounded-xl text-slate-500 hover:text-emerald-400 transition-colors"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    {selectedAsset.marketType === 'good' && (
                      <button 
                        onClick={() => iniciarVenda(selectedAsset.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-600/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ml-4"
                      >
                        <DollarSign className="w-3 h-3" /> Vender Ativo
                      </button>
                    )}
                    <button 
                      onClick={() => tomarEmprestimoComGarantia(selectedAsset.id)}
                      disabled={game.loans.some(l => l.collateralAssetId === selectedAsset.id)}
                      className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ml-2 ${
                        game.loans.some(l => l.collateralAssetId === selectedAsset.id)
                          ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                          : 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border-indigo-600/20'
                      }`}
                    >
                      <Landmark className="w-3 h-3" /> {game.loans.some(l => l.collateralAssetId === selectedAsset.id) ? 'Em Garantia' : 'Solicitar Crédito'}
                    </button>
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{selectedAsset.category}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatBox label="Renda Mensal" value={`R$ ${selectedAsset.passiveIncome.toLocaleString()}`} color="emerald" />
                    <StatBox label="Funcionários" value={`${selectedAsset.staff.length} / ${selectedAsset.maxEmployees}`} color="white" />
                    <StatBox label="Fluxo Clientes" value={`~${selectedAsset.customerFlow}/mês`} color="indigo" />
                    <StatBox label="Total Clientes" value={selectedAsset.stats.totalCustomers.toString()} color="white" />
                  </div>

                  {/* Upgrades */}
                  <CollapsibleSection title="Melhorias Estruturais" icon={<Zap className="w-4 h-4 text-emerald-400" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedAsset.upgrades.map(upgrade => (
                        <div key={upgrade.id} className={`p-6 rounded-[2rem] border-2 transition-all ${upgrade.unlocked ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-800/30 border-slate-800'}`}>
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <p className="text-xs font-black text-white uppercase tracking-tight">{upgrade.name}</p>
                              <p className="text-[10px] text-slate-500 font-medium mt-1">{upgrade.description}</p>
                            </div>
                            {upgrade.unlocked && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                          </div>
                          <div className="flex items-center justify-between mt-6">
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">+{upgrade.incomeBonus.toLocaleString()} /mês</p>
                            {!upgrade.unlocked && (
                              <button 
                                onClick={() => realizarUpgrade(selectedAsset.id, upgrade.id)}
                                className="bg-white text-black hover:bg-emerald-400 font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all"
                              >
                                R$ {upgrade.cost.toLocaleString()}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleSection>

                  {/* Services & Marketing */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <CollapsibleSection title="Serviços Terceirizados" icon={<HandCoins className="w-4 h-4 text-indigo-400" />}>
                      <div className="space-y-3">
                        {AVAILABLE_SERVICES.map((service, idx) => {
                          const isHired = selectedAsset.hiredServices.some(s => s.category === service.category);
                          return (
                            <div key={idx} className={`p-4 rounded-2xl border transition-all ${isHired ? 'bg-indigo-500/5 border-indigo-500/20 opacity-60' : 'bg-slate-800/30 border-slate-800'}`}>
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-[11px] font-black text-white uppercase tracking-tight">{service.name}</p>
                                  <p className="text-[9px] text-emerald-400 font-bold">+{Math.round((service.incomeMultiplier - 1) * 100)}% Renda</p>
                                </div>
                                <button 
                                  onClick={() => contratarServico(selectedAsset.id, service)}
                                  disabled={isHired}
                                  className={`px-3 py-1.5 rounded-lg font-black text-[9px] uppercase tracking-widest transition-all ${isHired ? 'bg-slate-700 text-slate-500' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
                                >
                                  {isHired ? 'Ativo' : `R$ ${service.cost.toLocaleString()}`}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CollapsibleSection>

                    <CollapsibleSection title="Divulgação & Marketing" icon={<TrendingUp className="w-4 h-4 text-emerald-400" />}>
                      <div className="space-y-3">
                        {AVAILABLE_MARKETING.map((campaign, idx) => {
                          const isHired = selectedAsset.marketingCampaigns.some(c => c.name === campaign.name);
                          return (
                            <div key={idx} className={`p-4 rounded-2xl border transition-all ${isHired ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60' : 'bg-slate-800/30 border-slate-800'}`}>
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-[11px] font-black text-white uppercase tracking-tight">{campaign.name}</p>
                                  <p className="text-[9px] text-indigo-400 font-bold">+{campaign.flowBonus} Clientes/mês</p>
                                </div>
                                <button 
                                  onClick={() => contratarMarketing(selectedAsset.id, campaign)}
                                  disabled={isHired}
                                  className={`px-3 py-1.5 rounded-lg font-black text-[9px] uppercase tracking-widest transition-all ${isHired ? 'bg-slate-700 text-slate-500' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                                >
                                  {isHired ? 'Ativo' : `R$ ${campaign.cost.toLocaleString()}/mês`}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CollapsibleSection>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                  {/* Faturas Section */}
                  <CollapsibleSection title="Faturas Mensais" icon={<History className="w-4 h-4 text-rose-400" />} defaultOpen={false}>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3">
                          <Zap className="w-4 h-4 text-yellow-400" />
                          <span className="text-[10px] font-black text-white uppercase">Energia Elétrica</span>
                        </div>
                        <span className="text-xs font-black text-rose-400">-R$ {selectedAsset.utilities.electricity.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3">
                          <Ship className="w-4 h-4 text-blue-400" />
                          <span className="text-[10px] font-black text-white uppercase">Água e Esgoto</span>
                        </div>
                        <span className="text-xs font-black text-rose-400">-R$ {selectedAsset.utilities.water.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3">
                          <Users className="w-4 h-4 text-indigo-400" />
                          <span className="text-[10px] font-black text-white uppercase">Folha de Pagamento</span>
                        </div>
                        <span className="text-xs font-black text-rose-400">-R$ {(selectedAsset.staff.reduce((sum, s) => sum + s.salary, 0) + (selectedAsset.hrPolicy?.mealVoucher ? selectedAsset.staff.length * 800 : 0) + (selectedAsset.hrPolicy?.foodVoucher ? selectedAsset.staff.length * 600 : 0) + (selectedAsset.hrPolicy?.transportVoucher ? selectedAsset.staff.length * 300 : 0)).toLocaleString()}</span>
                      </div>
                      <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-500 uppercase">Total Operacional</span>
                        <span className="text-sm font-black text-rose-500">R$ {(selectedAsset.utilities.electricity + selectedAsset.utilities.water + selectedAsset.staff.reduce((sum, s) => sum + s.salary, 0) + (selectedAsset.hrPolicy?.mealVoucher ? selectedAsset.staff.length * 800 : 0) + (selectedAsset.hrPolicy?.foodVoucher ? selectedAsset.staff.length * 600 : 0) + (selectedAsset.hrPolicy?.transportVoucher ? selectedAsset.staff.length * 300 : 0)).toLocaleString()}</span>
                      </div>
                    </div>
                  </CollapsibleSection>

                  {/* HR Policy */}
                  <CollapsibleSection title="Políticas de Benefícios" icon={<HeartHandshake className="w-4 h-4 text-rose-400" />} defaultOpen={false}>
                    <div className="space-y-4">
                      {[
                        { id: 'mealVoucher', label: 'Vale Refeição (VR)', desc: 'R$ 800/mês por funcionário', icon: <Utensils className="w-4 h-4" /> },
                        { id: 'foodVoucher', label: 'Vale Alimentação (VA)', desc: 'R$ 600/mês por funcionário', icon: <ShoppingBag className="w-4 h-4" /> },
                        { id: 'transportVoucher', label: 'Vale Transporte (VT)', desc: 'R$ 300/mês por funcionário', icon: <Bus className="w-4 h-4" /> }
                      ].map(benefit => (
                        <div key={benefit.id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-3">
                            <div className="text-slate-500">{benefit.icon}</div>
                            <div>
                              <p className="text-[10px] font-black text-white uppercase">{benefit.label}</p>
                              <p className="text-[8px] text-slate-500 font-bold uppercase">{benefit.desc}</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              const currentPolicy = selectedAsset.hrPolicy || { mealVoucher: false, foodVoucher: false, transportVoucher: false, bonusPercentage: 0 };
                              atualizarHrPolicy(selectedAsset.id, { ...currentPolicy, [benefit.id]: !currentPolicy[benefit.id as keyof typeof currentPolicy] });
                            }}
                            className={`w-10 h-5 rounded-full transition-all relative ${selectedAsset.hrPolicy?.[benefit.id as keyof typeof selectedAsset.hrPolicy] ? 'bg-emerald-500' : 'bg-slate-700'}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${selectedAsset.hrPolicy?.[benefit.id as keyof typeof selectedAsset.hrPolicy] ? 'right-1' : 'left-1'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </CollapsibleSection>
                  <CollapsibleSection title="Gestão de Equipe" icon={<Users className="w-4 h-4 text-indigo-400" />} defaultOpen={false}>
                    <div className="space-y-6">
                      <div className="bg-indigo-500/5 border border-indigo-500/10 p-6 rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-black text-white uppercase tracking-tight">Expandir Vagas</p>
                          <p className="text-[9px] text-slate-500 font-medium">+5 funcionários</p>
                        </div>
                        <button onClick={() => aumentarVagas(selectedAsset.id)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[9px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all">R$ {(selectedAsset.price * 0.1).toLocaleString()}</button>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Contratar Local</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead>
                              <tr className="text-slate-500">
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest pl-4">Cargo</th>
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest text-center">Nível</th>
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest text-right">Salário</th>
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest text-right">Bônus</th>
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest text-center">Benefícios</th>
                                <th className="pb-2 text-[8px] font-black uppercase tracking-widest text-right pr-4">Ação</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(ROLE_OPTIONS[selectedAsset.category] || []).map((role, idx) => (
                                <tr key={idx} className="group bg-slate-800/20 hover:bg-slate-800/40 transition-all">
                                  <td className="py-4 pl-4 rounded-l-2xl border-y border-l border-slate-800/50">
                                    <p className="text-[10px] font-black text-white uppercase tracking-tight">{role.role}</p>
                                  </td>
                                  <td className="py-4 text-center border-y border-slate-800/50">
                                    <span className={`text-[7px] px-2 py-1 rounded-lg uppercase font-black ${
                                      role.level === 'Junior' ? 'bg-blue-500/10 text-blue-400' :
                                      role.level === 'Pleno' ? 'bg-indigo-500/10 text-indigo-400' :
                                      role.level === 'Senior' ? 'bg-purple-500/10 text-purple-400' :
                                      'bg-amber-500/10 text-amber-400'
                                    }`}>
                                      {role.level}
                                    </span>
                                  </td>
                                  <td className="py-4 text-right border-y border-slate-800/50">
                                    <p className="text-[9px] font-black text-rose-400">R$ {role.salary.toLocaleString()}</p>
                                  </td>
                                  <td className="py-4 text-right border-y border-slate-800/50">
                                    <p className="text-[9px] font-black text-emerald-400">+{role.bonus.toLocaleString()}</p>
                                  </td>
                                  <td className="py-4 text-center border-y border-slate-800/50">
                                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{role.benefits}</p>
                                  </td>
                                  <td className="py-4 text-right pr-4 rounded-r-2xl border-y border-r border-slate-800/50">
                                    <button 
                                      onClick={() => contratarStaffLocal(selectedAsset.id, role)}
                                      disabled={selectedAsset.staff.length >= selectedAsset.maxEmployees}
                                      className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-black text-[8px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all active:scale-95"
                                    >
                                      Contratar
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {selectedAsset.staff.length > 0 && (
                        <div className="pt-6 border-t border-slate-800">
                          <p className="text-[10px] font-black text-slate-500 uppercase mb-4">Equipe Atual ({selectedAsset.staff.length})</p>
                          <div className="space-y-3">
                            {selectedAsset.staff.map((s, i) => (
                              <div key={s.id} className="bg-slate-800/30 border border-slate-800 p-4 rounded-2xl space-y-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[11px] font-black text-white uppercase">{s.name}</p>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{s.role}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-[10px] font-black text-rose-400">-R$ {s.salary.toLocaleString()}</p>
                                    {s.onVacation && <span className="text-[8px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded uppercase font-black">Em Férias</span>}
                                  </div>
                                </div>
                                
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => darFeriasStaffLocal(selectedAsset.id, s.id)}
                                    disabled={s.onVacation}
                                    className="flex-1 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
                                  >
                                    Férias
                                  </button>
                                  <button 
                                    onClick={() => {
                                      const val = prompt("Valor do bônus para " + s.name + ":", "1000");
                                      if (val) pagarBonusStaffLocal(selectedAsset.id, s.id, parseInt(val));
                                    }}
                                    className="flex-1 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all"
                                  >
                                    Bônus
                                  </button>
                                  <button 
                                    onClick={() => {
                                      if (confirm("Deseja demitir " + s.name + " COM TODOS os direitos? (Aviso prévio, multa FGTS, férias e 13º proporcionais)")) {
                                        demitirStaffLocal(selectedAsset.id, s.id, true);
                                      }
                                    }}
                                    className="flex-1 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all"
                                  >
                                    Direitos
                                  </button>
                                  <button 
                                    onClick={() => {
                                      if (confirm("Deseja demitir " + s.name + " por JUSTA CAUSA? (Sem multa, sem aviso prévio, sem proporcionais)")) {
                                        demitirStaffLocal(selectedAsset.id, s.id, false);
                                      }
                                    }}
                                    className="flex-1 py-2 bg-slate-600/10 hover:bg-slate-600/20 text-slate-400 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all"
                                  >
                                    J. Causa
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CollapsibleSection>
                </div>
              </div>
            </div>
          )}
          {/* Purchase Modal */}
          <AnimatePresence>
            {buyingAsset && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              >
                <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="bg-[#0a0c10] border border-slate-800 w-full max-w-md rounded-[3rem] overflow-hidden shadow-2xl"
                >
                  <div className="p-8 border-b border-slate-800">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Confirmar Compra</h2>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{buyingAsset.name}</p>
                  </div>
                  <div className="p-8 space-y-6">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Nome da Empresa</label>
                      <input 
                        type="text" 
                        value={newAssetName}
                        onChange={(e) => setNewAssetName(e.target.value)}
                        placeholder="Ex: Minha Nova Empresa"
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white font-bold focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div className="p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase">Preço</span>
                        <span className="text-lg font-black text-white">R$ {buyingAsset.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-500 uppercase">Renda Estimada</span>
                        <span className="text-sm font-black text-emerald-400">+R$ {buyingAsset.passiveIncome.toLocaleString()}/mês</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 bg-slate-900/50 border-t border-slate-800 flex gap-4">
                    <button onClick={() => setBuyingAsset(null)} className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-slate-700 transition-all">
                      Cancelar
                    </button>
                    <button onClick={confirmarCompra} className="flex-1 py-4 bg-emerald-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-900/20">
                      Confirmar
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sale Modal */}
          <AnimatePresence>
            {sellingAsset && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              >
                <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="bg-[#0a0c10] border border-slate-800 w-full max-w-md rounded-[3rem] overflow-hidden shadow-2xl"
                >
                  <div className="p-8 border-b border-slate-800">
                    <h2 className="text-2xl font-black text-rose-400 uppercase tracking-tighter italic">Confirmar Venda</h2>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{sellingAsset.asset.customName || sellingAsset.asset.name}</p>
                  </div>
                  <div className="p-8 space-y-6">
                    <p className="text-slate-400 text-sm font-medium leading-relaxed">
                      Você está prestes a vender este ativo para o mercado. A avaliação atual leva em conta a depreciação e flutuações do mercado.
                    </p>
                    <div className="p-6 bg-rose-500/5 rounded-3xl border border-rose-500/10">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase">Preço de Compra</span>
                        <span className="text-sm font-black text-slate-400 line-through">R$ {sellingAsset.asset.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-rose-400 uppercase">Valor de Venda</span>
                        <span className="text-xl font-black text-white">R$ {sellingAsset.valuation.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 bg-slate-900/50 border-t border-slate-800 flex gap-4">
                    <button onClick={() => setSellingAsset(null)} className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-slate-700 transition-all">
                      Cancelar
                    </button>
                    <button onClick={confirmarVenda} className="flex-1 py-4 bg-rose-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-rose-500 transition-all shadow-lg shadow-rose-900/20">
                      Vender
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Report Modal */}
          <AnimatePresence>
            {showReport && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              >
                <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  className="bg-[#0a0c10] border border-slate-800 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl"
                >
                  <div className="p-8 border-b border-slate-800 flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Relatório Mensal Detalhado</h2>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Mês {game.month - 1}</p>
                    </div>
                    <button onClick={() => setShowReport(false)} className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                    {(() => {
                      const report = game.history.find(h => h.type === 'monthly_report');
                      if (!report) return <p className="text-center text-slate-500 py-10">Nenhum relatório disponível.</p>;
                      
                      return (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                              <p className="text-[10px] font-black text-emerald-400 uppercase mb-2">Receita Total</p>
                              <p className="text-2xl font-black text-white">R$ {report.details?.passiveIncome?.toLocaleString()}</p>
                            </div>
                            <div className="p-6 bg-rose-500/5 rounded-3xl border border-rose-500/10">
                              <p className="text-[10px] font-black text-rose-400 uppercase mb-2">Fluxo de Caixa Líquido</p>
                              <p className={`text-2xl font-black ${report.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>R$ {report.amount.toLocaleString()}</p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Detalhamento de Despesas</h3>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl">
                                <span className="text-xs font-bold text-slate-300">Pagamento de Empréstimos</span>
                                <span className="text-xs font-black text-rose-400">-R$ {report.details?.loanPayments?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl">
                                <span className="text-xs font-bold text-slate-300">Folha de Pagamento (Salários)</span>
                                <span className="text-xs font-black text-rose-400">-R$ {report.details?.salaries?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl">
                                <span className="text-xs font-bold text-slate-300">Faturas de Utilidades (Água/Luz)</span>
                                <span className="text-xs font-black text-rose-400">-R$ {report.details?.utilities?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl">
                                <span className="text-xs font-bold text-slate-300">Serviços Terceirizados</span>
                                <span className="text-xs font-black text-rose-400">-R$ {report.details?.services?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-2xl">
                                <span className="text-xs font-bold text-slate-300">Campanhas de Marketing</span>
                                <span className="text-xs font-black text-rose-400">-R$ {report.details?.marketing?.toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="p-8 bg-slate-900/50 border-t border-slate-800">
                    <button onClick={() => setShowReport(false)} className="w-full py-4 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-400 transition-all">
                      Fechar Relatório
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
        active ? 'bg-white text-black shadow-lg shadow-white/5' : 'text-slate-500 hover:text-white hover:bg-slate-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatBox({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
      <p className="text-[10px] font-black text-slate-500 uppercase mb-1">{label}</p>
      <p className={`text-lg font-black text-${color === 'white' ? 'white' : color + '-400'}`}>{value}</p>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  color: 'emerald' | 'indigo' | 'rose';
}

const StatCard: FC<StatCardProps> = ({ label, value, icon, color }) => {
  const colors = {
    emerald: 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400',
    indigo: 'bg-indigo-500/5 border-indigo-500/10 text-indigo-400',
    rose: 'bg-rose-500/5 border-rose-500/10 text-rose-400',
  };

  return (
    <div className={`p-4 rounded-2xl border ${colors[color]} flex flex-col justify-between h-full`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-[9px] font-black uppercase tracking-widest opacity-60">{label}</p>
        {icon}
      </div>
      <p className="text-lg font-black tracking-tighter text-white">{value}</p>
    </div>
  );
}

interface AssetCardProps {
  asset: Omit<Asset, 'id' | 'hiredServices' | 'utilities' | 'marketingCampaigns'>;
  onBuy: () => void;
  canAfford: boolean;
  icon: ReactNode;
}

const AssetCard: FC<AssetCardProps> = ({ asset, onBuy, canAfford, icon }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-[#12151c] border border-slate-800 p-6 rounded-[2rem] group hover:border-emerald-500/30 transition-all"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-800 rounded-2xl text-slate-400 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
            {icon}
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight">{asset.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{asset.category}</span>
              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${asset.marketType === 'good' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                {asset.marketType === 'good' ? 'Bem' : 'Empresa'}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className={`text-xs font-black ${asset.passiveIncome >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {asset.passiveIncome >= 0 ? '+' : ''}R$ {asset.passiveIncome.toLocaleString()}
            <span className="text-[9px] opacity-60 ml-1">/mês</span>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Preço de Venda</p>
          <p className="text-lg font-black text-white tracking-tighter">R$ {asset.price.toLocaleString()}</p>
        </div>
        <button 
          onClick={onBuy}
          disabled={!canAfford}
          className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 group/btn ${
            canAfford 
              ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 active:scale-95' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
          }`}
        >
          Adquirir
          <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
}

interface CollapsibleSectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

const CollapsibleSection: FC<CollapsibleSectionProps> = ({ title, icon, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="bg-[#12151c] border border-slate-800 rounded-[2.5rem] overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-8 flex items-center justify-between hover:bg-slate-800/20 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 rounded-xl">
            {icon}
          </div>
          <h3 className="text-sm font-black text-white uppercase tracking-widest">{title}</h3>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        >
          <ChevronRight className="w-5 h-5 text-slate-500" />
        </motion.div>
      </button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="p-8 pt-0 border-t border-slate-800/50 overflow-hidden">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};


