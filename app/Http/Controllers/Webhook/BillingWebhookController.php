<?php

namespace App\Http\Controllers\Webhook;

use App\Http\Controllers\Controller;
use App\Models\PaymentWebhookLog;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BillingWebhookController extends Controller
{
    public function handleRazorpay(Request $request): JsonResponse
    {
        $secret = (string) config('services.razorpay.webhook_secret', env('RAZORPAY_WEBHOOK_SECRET', ''));
        $signature = (string) $request->header('X-Razorpay-Signature', '');
        $rawBody = $request->getContent();

        if ($secret === '' || $signature === '') {
            return response()->json(['error' => 'Webhook signature verification failed.'], 401);
        }

        $expected = hash_hmac('sha256', $rawBody, $secret);
        if (! hash_equals($expected, $signature)) {
            return response()->json(['error' => 'Invalid webhook signature.'], 401);
        }

        $payload = $request->json()->all();
        $eventId = (string) ($payload['event_id'] ?? $request->header('X-Razorpay-Event-Id', ''));
        $eventType = (string) ($payload['event'] ?? 'unknown');

        if ($eventId === '') {
            return response()->json(['error' => 'Missing event_id.'], 422);
        }

        // Prevent duplicate webhook processing
        if (PaymentWebhookLog::where('event_id', $eventId)->exists()) {
            return response()->json(['status' => 'already_processed']);
        }

        DB::transaction(function () use ($eventId, $eventType, $payload) {
            PaymentWebhookLog::create([
                'gateway' => 'razorpay',
                'event_id' => $eventId,
                'event_type' => $eventType,
                'signature_verified' => true,
                'payload' => $payload,
                'processed_at' => now(),
            ]);

            if ($eventType === 'payment.captured') {
                $invoiceNumber = $payload['invoice_number'] ?? null;
                $invoice = $invoiceNumber ? SubscriptionInvoice::where('invoice_number', $invoiceNumber)->first() : null;

                if ($invoice && $invoice->status !== 'paid') {
                    SubscriptionPayment::create([
                        'tenant_id' => $invoice->tenant_id,
                        'subscription_invoice_id' => $invoice->id,
                        'gateway' => 'razorpay',
                        'gateway_payment_id' => $payload['payment_id'] ?? null,
                        'gateway_order_id' => $payload['order_id'] ?? null,
                        'amount' => $invoice->amount,
                        'currency' => $invoice->currency,
                        'status' => 'successful',
                        'payload' => $payload,
                        'paid_at' => now(),
                    ]);

                    $invoice->update(['status' => 'paid', 'paid_at' => now()]);
                    $invoice->subscription?->update(['status' => 'active']);
                    $invoice->tenant?->update(['status' => 'active']);
                }
            }
        });

        return response()->json(['status' => 'processed']);
    }
}
