import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('session_id');
    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Session-ID fehlt.' }, { status: 400 });
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecretKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Stripe nicht konfiguriert.',
          fallback: true,
        },
        { status: 501 }
      );
    }

    const stripe = new Stripe(stripeSecretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return NextResponse.json(
        {
          success: false,
          error: 'Zahlung wurde noch nicht abgeschlossen.',
          status: session.payment_status,
        },
        { status: 402 }
      );
    }

    return NextResponse.json({
      success: true,
      credits: parseInt(session.metadata?.credits || '1', 10),
      packageId: session.metadata?.packageId || 'zuhause',
      packageName: session.metadata?.packageName || 'ImmoKenner Paket',
      email: session.metadata?.email || session.customer_details?.email || '',
      paymentStatus: session.payment_status,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Verifizierung fehlgeschlagen.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
