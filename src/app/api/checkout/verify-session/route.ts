import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Session ID is missing.' }, { status: 400 });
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

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ 
        success: false, 
        error: 'Session is not paid.', 
        status: session.payment_status 
      }, { status: 402 });
    }

    const credits = parseInt(session.metadata?.credits || '1', 10);
    const email = session.metadata?.email || session.customer_details?.email || '';
    const packageName = session.metadata?.packageName || '';

    return NextResponse.json({
      success: true,
      credits,
      email,
      packageName,
      paymentStatus: session.payment_status,
    });
  } catch (error: any) {
    console.error('Error verifying Stripe session:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
