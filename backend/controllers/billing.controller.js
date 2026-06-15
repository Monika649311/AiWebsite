import { PLANS } from "../config/plan.js";
import stripe from "../config/stripe.js";

export const billing = async (req, res) => {
  try {
    const { planType } = req.body;

    if (!planType) {
      return res.status(400).json({
        message: "Plan type is required",
      });
    }

    const userId = req.user._id;
    const plan = PLANS[planType];

    if (!plan || plan.price === 0) {
      return res.status(400).json({
        message: "Invalid paid plan",
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",

      payment_method_types: ["card"],

      line_items: [
        {
          price_data: {
            currency: "inr",

            product_data: {
              name: `GenWeb.ai ${planType.toUpperCase()} Plan`,
            },

            unit_amount: plan.price * 100,
          },

          quantity: 1,
        },
      ],

      metadata: {
        userId: userId.toString(),
        credits: String(plan.credits),
        plan: planType,
      },

      success_url: `${process.env.FRONTEND_URL}/`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing`,
    });

    return res.status(200).json({
      success: true,
      sessionUrl: session.url,
    });
  } catch (error) {
    console.error("Stripe Billing Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};