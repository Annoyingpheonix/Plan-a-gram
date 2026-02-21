import React, { useState } from 'react';
import { CreditCard, CheckCircle2, Download, Clock, Shield, Zap, FileText, ChevronRight, X, Star, Check, AlertCircle, Users, HardDrive, MessageSquare } from 'lucide-react';

interface BillingViewProps {
  onBack: () => void;
}

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    description: 'Perfect for trying out Plan-a-gram.',
    features: ['1,000 AI Words/mo', '1 Social Account', 'Basic Analytics', '3 Saved Drafts'],
    buttonText: 'Downgrade',
    current: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29',
    description: 'For creators ready to grow.',
    features: ['Unlimited AI Words', '5 Social Accounts', 'Advanced Analytics', 'Unlimited Drafts', 'Priority Support'],
    buttonText: 'Current Plan',
    current: true,
    popular: true,
  },
  {
    id: 'agency',
    name: 'Agency',
    price: '$99',
    description: 'For teams and agencies.',
    features: ['Everything in Pro', 'Unlimited Accounts', 'White-label Reports', 'Team Collaboration', 'API Access'],
    buttonText: 'Upgrade',
    current: false,
  }
];

export const BillingView: React.FC<BillingViewProps> = ({ onBack }) => {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const invoices = [
    { id: 'INV-2024-001', date: 'Oct 24, 2024', amount: '$29.00', status: 'Paid', card: '4242' },
    { id: 'INV-2024-002', date: 'Sep 24, 2024', amount: '$29.00', status: 'Paid', card: '4242' },
    { id: 'INV-2024-003', date: 'Aug 24, 2024', amount: '$29.00', status: 'Paid', card: '1023' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-20">
      
      {/* Header */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <button onClick={onBack} className="hover:text-gray-900 dark:hover:text-gray-300 transition-colors">Settings</button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 dark:text-white font-medium">Billing & Usage</span>
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden max-h-[90vh] overflow-y-auto animate-scaleIn">
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center sticky top-0 bg-white dark:bg-gray-900 z-10">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Change Plan</h3>
                        <p className="text-sm text-gray-500">Choose the plan that fits your needs.</p>
                    </div>
                    <button onClick={() => setShowUpgradeModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PLANS.map((plan) => (
                        <div 
                            key={plan.id} 
                            className={`
                                relative p-6 rounded-2xl border flex flex-col h-full transition-all duration-200
                                ${plan.popular 
                                    ? 'border-pink-500 ring-4 ring-pink-500/10 shadow-xl scale-[1.02] bg-white dark:bg-gray-800' 
                                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:border-gray-300 dark:hover:border-gray-600'
                                }
                            `}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                                    <Star className="w-3 h-3 fill-white" /> POPULAR
                                </div>
                            )}
                            
                            <div className="mb-4">
                                <h4 className="text-lg font-bold text-gray-900 dark:text-white">{plan.name}</h4>
                                <p className="text-xs text-gray-500 mt-1 h-8">{plan.description}</p>
                            </div>
                            
                            <div className="mb-6">
                                <span className="text-3xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                                <span className="text-gray-500">/mo</span>
                            </div>

                            <ul className="space-y-3 mb-8 flex-1">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.popular ? 'text-pink-500' : 'text-gray-400'}`} />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button 
                                disabled={plan.current}
                                className={`
                                    w-full py-2.5 rounded-xl font-bold text-sm transition-all
                                    ${plan.current 
                                        ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-default' 
                                        : plan.popular 
                                            ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-black dark:hover:bg-gray-100 shadow-lg' 
                                            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }
                                `}
                            >
                                {plan.buttonText}
                            </button>
                        </div>
                    ))}
                </div>
                
                <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 text-center text-xs text-gray-500">
                    Prices in USD. Taxes may apply. By continuing you agree to our Terms of Service.
                </div>
            </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Plan & Usage */}
          <div className="lg:col-span-2 space-y-8">
              
              {/* Current Plan & Usage Card */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
                         <Zap className="w-64 h-64 text-gray-900 dark:text-white transform rotate-12" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Current Plan</h2>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Plan-a-gram Pro</h1>
                                    <span className="px-2 py-0.5 rounded-md bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold border border-green-200 dark:border-green-800">
                                        ACTIVE
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 mt-2">Renews on Nov 24, 2024 • $29.00/mo</p>
                            </div>
                            <button 
                                onClick={() => setShowUpgradeModal(true)}
                                className="px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold text-sm hover:scale-105 transition-transform shadow-lg"
                            >
                                Change Plan
                            </button>
                        </div>

                        {/* Detailed Usage Stats */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                        <MessageSquare className="w-3.5 h-3.5" /> AI Words
                                    </span>
                                    <span className="text-gray-500">85%</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full w-[85%]"></div>
                                </div>
                                <div className="text-[10px] text-gray-400">85,000 / 100,000 words</div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                        <HardDrive className="w-3.5 h-3.5" /> Storage
                                    </span>
                                    <span className="text-gray-500">42%</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-pink-500 rounded-full w-[42%]"></div>
                                </div>
                                <div className="text-[10px] text-gray-400">2.1 GB / 5 GB</div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                        <Users className="w-3.5 h-3.5" /> Seats
                                    </span>
                                    <span className="text-gray-500">1 of 3</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-purple-500 rounded-full w-[33%]"></div>
                                </div>
                                <div className="text-[10px] text-gray-400">2 seats available</div>
                            </div>
                        </div>
                    </div>
              </div>

              {/* Invoice History */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                 <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                     <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                         <Clock className="w-5 h-5 text-gray-400" /> Invoice History
                     </h3>
                     <button className="text-xs font-medium text-pink-500 hover:text-pink-600">Download All</button>
                 </div>
                 <div className="overflow-x-auto">
                     <table className="w-full text-left text-sm">
                         <thead className="bg-gray-50/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 uppercase text-[11px] font-semibold tracking-wider">
                             <tr>
                                 <th className="px-6 py-4">Invoice</th>
                                 <th className="px-6 py-4">Date</th>
                                 <th className="px-6 py-4">Amount</th>
                                 <th className="px-6 py-4">Card</th>
                                 <th className="px-6 py-4">Status</th>
                                 <th className="px-6 py-4 text-right">Action</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                             {invoices.map((inv) => (
                                 <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                                     <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{inv.id}</td>
                                     <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{inv.date}</td>
                                     <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{inv.amount}</td>
                                     <td className="px-6 py-4 text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                         <CreditCard className="w-3 h-3" /> •••• {inv.card}
                                     </td>
                                     <td className="px-6 py-4">
                                         <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border border-green-100 dark:border-green-900/30">
                                             <CheckCircle2 className="w-3 h-3" /> {inv.status}
                                         </span>
                                     </td>
                                     <td className="px-6 py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                         <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                                             <Download className="w-4 h-4" />
                                         </button>
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
              </div>
          </div>

          {/* Right Column: Payment & Contact */}
          <div className="space-y-8">
              
              {/* Payment Methods */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-gray-400" /> Payment Methods
                      </h3>
                      <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                          <PlusIcon className="w-4 h-4 text-gray-500" />
                      </button>
                  </div>
                  
                  <div className="space-y-3">
                      <div className="flex items-center gap-4 p-4 border border-pink-200 dark:border-pink-900/30 rounded-2xl bg-pink-50/50 dark:bg-pink-900/10 relative">
                          <div className="w-12 h-8 bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0">
                             <span className="font-bold text-blue-600 italic text-[10px]">VISA</span>
                          </div>
                          <div className="flex-1">
                              <div className="flex items-center gap-2">
                                  <div className="text-sm font-bold text-gray-900 dark:text-white">•••• 4242</div>
                                  <span className="text-[10px] font-bold text-pink-600 dark:text-pink-400 bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded border border-pink-100 dark:border-pink-900/30">DEFAULT</span>
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">Expires 12/2025</div>
                          </div>
                      </div>

                      <div className="flex items-center gap-4 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer opacity-70 hover:opacity-100">
                          <div className="w-12 h-8 bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0">
                             <div className="flex -space-x-1">
                                 <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
                                 <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
                             </div>
                          </div>
                          <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">•••• 1023</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">Expires 08/2024</div>
                          </div>
                      </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-start gap-3 text-xs text-gray-500 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl">
                          <Shield className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                          <p>Payments are processed securely by Stripe. We do not store your full card details.</p>
                      </div>
                  </div>
              </div>

              {/* Billing Details */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                   <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-gray-400" /> Billing Details
                      </h3>
                      <button className="text-xs font-medium text-pink-500 hover:text-pink-600 transition-colors">Edit</button>
                  </div>
                  <div className="space-y-4">
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          <span className="block text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1">Company Name</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white block">Sarah Creative LLC</span>
                      </div>
                       <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          <span className="block text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1">Email Address</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white block">billing@creativevibes.com</span>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          <span className="block text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1">Billing Address</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white block leading-relaxed">
                              123 Creator Ave, Suite 101<br/>
                              Los Angeles, CA 90210<br/>
                              United States
                          </span>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          <span className="block text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1">Tax ID / VAT</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white block">US-123456789</span>
                      </div>
                  </div>
              </div>

               {/* Help Card */}
               <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 text-white relative overflow-hidden">
                   <div className="relative z-10">
                       <h4 className="font-bold mb-2">Need help with billing?</h4>
                       <p className="text-sm text-gray-300 mb-4">Contact our priority support team for assistance with invoices or payments.</p>
                       <button className="text-xs font-bold bg-white text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                           Contact Support
                       </button>
                   </div>
                   <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
               </div>

          </div>
      </div>
    </div>
  );
};

// Helper Icon
const PlusIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
    </svg>
);
