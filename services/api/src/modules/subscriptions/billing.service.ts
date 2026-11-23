/**
 * SWORDNEX MAIL — SUBSCRIPTION & PRORATION ENGINE
 * SwordNex Technologies Private Limited
 * 
 * Computes GST (18% in India), monthly/annual pricing, and mid-cycle upgrade proration.
 */

export interface IProrationResult {
  unusedCurrentPlanCredit: number; // in minor units / cents / paise
  newPlanCharge: number;
  netPayable: number;
  daysRemaining: number;
  totalCycleDays: number;
}

export class BillingEngineService {
  public static readonly GST_PERCENT = 18; // 18% GST in India

  /**
   * Calculate invoice totals including Indian GST (IGST/CGST/SGST)
   */
  static calculateInvoiceTotals(
    subtotalCents: number,
    country = 'IN'
  ): { subtotal: number; tax: number; total: number } {
    let tax = 0;
    if (country === 'IN') {
      tax = Math.round((subtotalCents * BillingEngineService.GST_PERCENT) / 100);
    }
    return {
      subtotal: subtotalCents,
      tax,
      total: subtotalCents + tax,
    };
  }

  /**
   * Calculate proration credit and charge when a customer upgrades their plan mid-cycle
   */
  static calculateProration(params: {
    currentPlanMonthlyPrice: number;
    newPlanMonthlyPrice: number;
    cycleStart: Date;
    cycleEnd: Date;
    changeDate?: Date;
  }): IProrationResult {
    const changeTime = params.changeDate ? params.changeDate.getTime() : Date.now();
    const startTime = params.cycleStart.getTime();
    const endTime = params.cycleEnd.getTime();

    const totalCycleMs = Math.max(endTime - startTime, 1);
    const remainingMs = Math.max(endTime - changeTime, 0);

    const totalCycleDays = Math.ceil(totalCycleMs / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.ceil(remainingMs / (1000 * 60 * 60 * 24));

    const ratioRemaining = Math.min(Math.max(remainingMs / totalCycleMs, 0), 1);

    // Unused portion of current plan
    const unusedCurrentPlanCredit = Math.round(params.currentPlanMonthlyPrice * ratioRemaining);
    // Cost of new plan for remaining period
    const newPlanCharge = Math.round(params.newPlanMonthlyPrice * ratioRemaining);
    // Net difference customer pays now
    const netPayable = Math.max(newPlanCharge - unusedCurrentPlanCredit, 0);

    return {
      unusedCurrentPlanCredit,
      newPlanCharge,
      netPayable,
      daysRemaining,
      totalCycleDays,
    };
  }
}
