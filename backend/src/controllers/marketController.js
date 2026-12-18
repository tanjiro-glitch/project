const db = require('../db/database');

/**
 * Get Price Transparency Comparison Data
 */
async function getPriceTransparencyData(req, res) {
  try {
    const references = await db.query(`
      SELECT * FROM price_references
      ORDER BY category ASC, crop_name ASC
    `);

    // Comparative breakdown metrics
    const comparisons = references.map(ref => {
      const mandiPrice = ref.modal_price_per_kg;
      const retailPrice = ref.retail_estimate_per_kg;

      // FarmDirect recommended direct price (~45% above mandi, ~25% below retail)
      const fairDirectPrice = Number((mandiPrice * 1.45).toFixed(1));
      const consumerSavings = Number((retailPrice - fairDirectPrice).toFixed(1));
      const consumerSavingsPct = Math.round((consumerSavings / retailPrice) * 100);
      const farmerExtraEarnings = Number((fairDirectPrice - mandiPrice).toFixed(1));
      const farmerUpliftPct = Math.round((farmerExtraEarnings / mandiPrice) * 100);

      return {
        id: ref.id,
        crop_name: ref.crop_name,
        category: ref.category,
        mandi_name: ref.mandi_name,
        state: ref.state,
        district: ref.district,
        mandi_modal_price: mandiPrice,
        mandi_min_price: ref.min_price_per_kg,
        mandi_max_price: ref.max_price_per_kg,
        traditional_retail_price: retailPrice,
        farmdirect_suggested_price: fairDirectPrice,
        consumer_savings_per_kg: consumerSavings,
        consumer_savings_pct: consumerSavingsPct,
        farmer_extra_earnings_per_kg: farmerExtraEarnings,
        farmer_uplift_pct: farmerUpliftPct,
        traditional_value_leakage: {
          middleman_trader_margin: Number((retailPrice * 0.38).toFixed(1)),
          mandi_commission_cess: Number((retailPrice * 0.08).toFixed(1)),
          multi_hop_freight_spoilage: Number((retailPrice * 0.16).toFixed(1)),
          farmer_received_share: Number((retailPrice * 0.38).toFixed(1))
        }
      };
    });

    return res.json({
      success: true,
      disclaimer: 'Note: Traditional retail and APMC mandi values reflect sample reference benchmark data. Actual market rates fluctuate based on grade, weather, moisture content, and regional transportation.',
      data: comparisons
    });
  } catch (err) {
    console.error('getPriceTransparencyData error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch price transparency data.', error: err.message });
  }
}

/**
 * Farmer Earnings Calculator Simulation
 */
async function calculateFarmerEarnings(req, res) {
  try {
    const {
      crop_name = 'Red Onion',
      quantity_kg = 1000,
      traditional_mandi_rate = 18, // ₹ per kg received at Mandi
      proposed_direct_rate = 26,  // ₹ per kg selling on FarmDirect
      packaging_cost_per_kg = 1.5,
      freight_cost_per_kg = 2.0
    } = req.body;

    const qty = parseFloat(quantity_kg) || 1000;
    const mandiRate = parseFloat(traditional_mandi_rate) || 18;
    const directRate = parseFloat(proposed_direct_rate) || 26;
    const packCost = parseFloat(packaging_cost_per_kg) || 1.5;
    const freightCost = parseFloat(freight_cost_per_kg) || 2.0;

    // Traditional Mandi Economics:
    // Gross Mandi Revenue = Qty * Mandi Rate
    const traditionalGross = qty * mandiRate;
    // Mandi Agent / Arthiya Commission ~ 6%
    const mandiCommission = traditionalGross * 0.06;
    // Hamali / Loading / Unloading ~ 2.5%
    const mandiHamali = traditionalGross * 0.025;
    // Weight cut / Grading shrinkage ~ 3%
    const mandiDeductions = traditionalGross * 0.03;
    // Net Traditional Earnings
    const traditionalNet = traditionalGross - (mandiCommission + mandiHamali + mandiDeductions);

    // FarmDirect Economics:
    // Gross Direct Revenue = Qty * Direct Rate
    const directGross = qty * directRate;
    // Packaging & crate cost
    const totalPackaging = qty * packCost;
    // Logistics / delivery subsidy
    const totalFreight = qty * freightCost;
    // Platform Facilitation Fee (Minimal 2%)
    const platformFee = directGross * 0.02;
    // Net FarmDirect Earnings
    const directNet = directGross - (totalPackaging + totalFreight + platformFee);

    // Uplift
    const netProfitGain = directNet - traditionalNet;
    const percentageUplift = traditionalNet > 0 ? ((netProfitGain / traditionalNet) * 100).toFixed(1) : 0;

    return res.json({
      success: true,
      simulation: {
        crop_name,
        quantity_kg: qty,
        traditional: {
          rate_per_kg: mandiRate,
          gross_revenue: Math.round(traditionalGross),
          agent_commission: Math.round(mandiCommission),
          mandi_charges_hamali: Math.round(mandiHamali + mandiDeductions),
          net_earnings: Math.round(traditionalNet)
        },
        farmdirect: {
          rate_per_kg: directRate,
          gross_revenue: Math.round(directGross),
          packaging_cost: Math.round(totalPackaging),
          freight_cost: Math.round(totalFreight),
          platform_fee_2pct: Math.round(platformFee),
          net_earnings: Math.round(directNet)
        },
        profit_uplift: {
          additional_profit_inr: Math.round(netProfitGain),
          percentage_gain: Number(percentageUplift),
          extra_earnings_per_kg: Number((netProfitGain / qty).toFixed(2))
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Calculation failed.', error: err.message });
  }
}

/**
 * Smart Price Recommendation Module
 */
async function getPriceRecommendation(req, res) {
  try {
    const { crop_name, category = 'vegetables', state = 'Maharashtra', is_organic = false, grade = 'A' } = req.query;

    // Search price references for close match
    let ref = null;
    if (crop_name) {
      ref = await db.get(`
        SELECT * FROM price_references
        WHERE crop_name LIKE ? OR category = ?
        ORDER BY id ASC LIMIT 1
      `, [`%${crop_name}%`, category]);
    }

    if (!ref) {
      ref = await db.get(`SELECT * FROM price_references WHERE category = ? LIMIT 1`, [category]);
    }

    // Default reference if database has no matching item
    const baseModal = ref ? ref.modal_price_per_kg : 25.0;
    const baseRetail = ref ? ref.retail_estimate_per_kg : 45.0;

    // Calculate smart adjustments:
    // Grade A: +10% premium, Grade B: baseline
    const gradeMultiplier = grade === 'A' ? 1.10 : 1.0;
    // Organic premium: +25%
    const organicMultiplier = (is_organic === 'true' || is_organic === '1' || is_organic === true) ? 1.25 : 1.0;

    const adjustedMandi = baseModal * gradeMultiplier;
    // Suggested price = ~35% - 45% above Mandi price
    const suggestedPrice = Math.round(adjustedMandi * 1.35 * organicMultiplier);
    const minFloorPrice = Math.round(adjustedMandi * 1.15); // Below this farmer undersells
    const maxCeilingPrice = Math.round(baseRetail * 0.85 * organicMultiplier); // Above this consumer finds it too close to retail

    return res.json({
      success: true,
      crop: crop_name || ref?.crop_name || 'Selected Crop',
      reference_mandi: ref ? ref.mandi_name : 'National APMC Index',
      reference_mandi_modal_price: baseModal,
      reference_retail_price: baseRetail,
      recommendation: {
        suggested_selling_price: suggestedPrice,
        min_floor_price: minFloorPrice,
        max_ceiling_price: Math.max(suggestedPrice + 4, maxCeilingPrice),
        unit: 'kg',
        demand_status: 'High Demand (Festival & Urban Consumer Season)',
        pricing_rationale: `Based on current APMC mandi baseline of ₹${baseModal}/kg, setting price at ₹${suggestedPrice}/kg gives you a +${Math.round(((suggestedPrice - baseModal) / baseModal) * 100)}% profit premium over mandi traders, while saving consumers 20-30% compared to supermarkets.`
      },
      disclaimer: 'Price recommendations are generated using current simulated APMC arrivals, seasonal volatility indices, and grade adjustments. You have full freedom to set your own price.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to generate price recommendation.', error: err.message });
  }
}

module.exports = {
  getPriceTransparencyData,
  calculateFarmerEarnings,
  getPriceRecommendation
};
