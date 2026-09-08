import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    const { packageName, price, credits, email } = await request.json();

    if (!packageName || !price || !credits) {
      return NextResponse.json({ success: false, error: 'Package details are missing.' }, { status: 400 });
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecretKey) {
      return NextResponse.json({ 
        success: false, 
        error: 'Stripe keys are not configured. Running in simulator mode.',
        fallback: true
      }, { status: 501 });
    }

    const stripe = new Stripe(stripeSecretKey);

    const origin = request.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal', 'klarna'],
      mode: 'payment',
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Immo-Check: ${packageName}`,
              description: `${credits} Analyse-Guthaben für Immobilien-Checks (Einmalzahlung, kein Abonnement)`,
            },
            unit_amount: Math.round(price * 100), // in cents
          },
          quantity: 1,
        },
      ],
      metadata: {
        packageName,
        credits: String(credits),
        email: email || '',
      },
      success_url: `${origin}/dashboard?payment_status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?payment_status=cancel`,
    });

    return NextResponse.json({ success: true, url: session.url });
  } catch (error: any) {
    console.error('Error creating Stripe session:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
