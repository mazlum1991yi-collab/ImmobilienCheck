import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { PACKAGES, PackageId } from '@/utils/packages';

export async function POST(request: NextRequest) {
  try {
    const { packageId, email, billingName } = await request.json();
    const pkg = PACKAGES[packageId as PackageId];

    if (!pkg) {
      return NextResponse.json({ success: false, error: 'Ungültiges Paket ausgewählt.' }, { status: 400 });
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecretKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Stripe ist noch nicht konfiguriert — Demo-Bestellung wird ausgeführt.',
          fallback: true,
        },
        { status: 501 }
      );
    }

    const stripe = new Stripe(stripeSecretKey);
    const origin = request.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'sepa_debit', 'klarna'],
      mode: 'payment',
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `ImmoKenner · ${pkg.name}`,
              description: `${pkg.credits} Analyse-Guthaben (Einmalzahlung inkl. 19 % MwSt., 12 Monate gültig)`,
            },
            unit_amount: Math.round(pkg.price * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        packageId: pkg.id,
        packageName: pkg.name,
        credits: String(pkg.credits),
        email: email || '',
        billingName: billingName || '',
      },
      success_url: `${origin}/konto?payment_status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#preise`,
    });

    return NextResponse.json({ success: true, url: session.url });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Checkout-Fehler';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
