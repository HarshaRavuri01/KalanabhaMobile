



export interface PaymentOrder {
    orderId: string;
    amount: number; 
    currency: string;
    keyId: string;
    paymentId: string;
    stage?: 'ADVANCE' | 'BALANCE';
}

export interface PaymentSummary {
    totalPaise: number;
    paidPaise: number;
    refundedPaise: number;
    balancePaise: number;
    advancePaise: number;
    balanceAvailable: boolean;
    installments: Array<{ stage: 'ADVANCE' | 'BALANCE'; amountInPaise: number; status: string; paidAt: string | null }>;
}



export interface RazorpayCheckoutSuccess {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}
