/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BusinessPlan {
  id: string;
  businessName: string;
  productType: string;
  targetMarket: string;
  usp: string;
  initialCapital: number;
  marketingStrategy: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  
  // Generated content parts
  executiveSummary: string;
  businessDescription: string;
  marketAnalysis: string;
  marketingPlan: string;
  operationalPlan: string;
  fundingUsage: string;
  conclusion: string;
}

export type ActiveTab = 'generator' | 'admin' | 'laravel';
