import React, { useState } from 'react';
import { CreditCard, QrCode, Wallet, Gift, X, CheckCircle, FileText, Download, ShieldCheck } from 'lucide-react';
import { addToLibrary } from '../services/gameService';
import { addCoins } from '../services/rewardService';
import { motion, AnimatePresence } from 'framer-motion';

const CheckoutModal = ({ isOpen, onClose, cartItems, onSuccess }) => {
    const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'wallet' | 'gift'
    const [processing, setProcessing] = useState(false);
    const [completedOrder, setCompletedOrder] = useState(null);

    if (!isOpen || cartItems.length === 0) return null;

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * 80), 0);
    const tax = Math.round(subtotal * 0.18); // 18% GST
    const totalAmount = Math.round(subtotal + tax);

    const handlePay = async () => {
        setProcessing(true);

        setTimeout(async () => {
            // Add all cart games to library
            for (const game of cartItems) {
                await addToLibrary(game);
            }

            // Reward user coins
            addCoins(Math.round(totalAmount / 10));

            const order = {
                orderId: 'NXT-' + Math.floor(100000 + Math.random() * 900000),
                date: new Date().toLocaleString(),
                items: cartItems,
                subtotal,
                tax,
                totalAmount,
                paymentMethod: paymentMethod.toUpperCase(),
                status: 'PAID'
            };

            setCompletedOrder(order);
            setProcessing(false);
            localStorage.setItem('gaming-vault-cart', JSON.stringify([]));
            if (onSuccess) onSuccess(order);
        }, 2000);
    };

    const downloadInvoice = () => {
        if (!completedOrder) return;

        const invoiceHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>NXT STORE Invoice - ${completedOrder.orderId}</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background: #0f172a; color: #fff; }
                .header { display: flex; justify-content: space-between; border-bottom: 2px solid #00ffcc; padding-bottom: 20px; }
                .title { font-size: 28px; font-weight: bold; color: #00ffcc; }
                .table { width: 100%; margin-top: 30px; border-collapse: collapse; }
                .table th, .table td { padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left; }
                .total { margin-top: 30px; text-align: right; font-size: 20px; color: #00ff88; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="header">
                <div>
                    <div class="title">NXT STORE</div>
                    <p>Official Digital Receipt</p>
                </div>
                <div>
                    <p><strong>Order ID:</strong> ${completedOrder.orderId}</p>
                    <p><strong>Date:</strong> ${completedOrder.date}</p>
                    <p><strong>Payment Method:</strong> ${completedOrder.paymentMethod}</p>
                </div>
            </div>
            <table class="table">
                <thead>
                    <tr><th>Item</th><th>Developer</th><th>Price</th></tr>
                </thead>
                <tbody>
                    ${completedOrder.items.map(i => `<tr><td>${i.title}</td><td>${i.developer || 'NXT Studio'}</td><td>₹${Math.round(i.price * 80)}</td></tr>`).join('')}
                </tbody>
            </table>
            <div class="total">
                <p>Subtotal: ₹${completedOrder.subtotal}</p>
                <p>GST (18%): ₹${completedOrder.tax}</p>
                <p style="font-size: 24px;">Grand Total: ₹${completedOrder.totalAmount}</p>
            </div>
        </body>
        </html>
        `;

        const blob = new Blob([invoiceHtml], { type: 'text/html' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Invoice-${completedOrder.orderId}.html`;
        link.click();
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10005,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{
                    width: '100%',
                    maxWidth: '540px',
                    background: 'rgba(15, 23, 42, 0.96)',
                    border: '1px solid rgba(0, 255, 204, 0.4)',
                    borderRadius: '24px',
                    padding: '28px',
                    position: 'relative',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 40px rgba(0,255,204,0.2)'
                }}
            >
                <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>
                    <X size={24} />
                </button>

                {!completedOrder ? (
                    <>
                        <h2 style={{ color: '#fff', margin: '0 0 16px 0', fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <ShieldCheck color="#00ffcc" size={28} /> SECURE CHECKOUT
                        </h2>

                        {/* Order Summary */}
                        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '20px' }}>
                            <div style={{ color: '#aaa', fontSize: '0.8rem', marginBottom: '8px' }}>ITEMS ({cartItems.length})</div>
                            {cartItems.map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', color: '#fff', fontSize: '0.88rem', margin: '4px 0' }}>
                                    <span>{item.title}</span>
                                    <span style={{ color: '#00ffcc', fontWeight: '700' }}>₹{Math.round(item.price * 80)}</span>
                                </div>
                            ))}
                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '12px 0' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '0.85rem' }}>
                                <span>Subtotal:</span>
                                <span>₹{subtotal}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '0.85rem' }}>
                                <span>Tax (GST 18%):</span>
                                <span>₹{tax}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#00ff88', fontSize: '1.1rem', fontWeight: '900', marginTop: '8px' }}>
                                <span>TOTAL:</span>
                                <span>₹{totalAmount}</span>
                            </div>
                        </div>

                        {/* Payment Method Selector */}
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '700', marginBottom: '10px' }}>Select Payment Method</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                                <button
                                    onClick={() => setPaymentMethod('upi')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '12px',
                                        background: paymentMethod === 'upi' ? 'rgba(0, 255, 204, 0.15)' : 'rgba(255,255,255,0.03)',
                                        border: paymentMethod === 'upi' ? '1px solid #00ffcc' : '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <QrCode size={20} color="#00ffcc" /> UPI / QR Scan
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('card')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '12px',
                                        background: paymentMethod === 'card' ? 'rgba(0, 255, 204, 0.15)' : 'rgba(255,255,255,0.03)',
                                        border: paymentMethod === 'card' ? '1px solid #00ffcc' : '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <CreditCard size={20} color="#00ffcc" /> Credit/Debit Card
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('wallet')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '12px',
                                        background: paymentMethod === 'wallet' ? 'rgba(0, 255, 204, 0.15)' : 'rgba(255,255,255,0.03)',
                                        border: paymentMethod === 'wallet' ? '1px solid #00ffcc' : '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Wallet size={20} color="#00ffcc" /> Vault Wallet
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('gift')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '12px',
                                        background: paymentMethod === 'gift' ? 'rgba(0, 255, 204, 0.15)' : 'rgba(255,255,255,0.03)',
                                        border: paymentMethod === 'gift' ? '1px solid #00ffcc' : '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Gift size={20} color="#00ffcc" /> Gift Card
                                </button>
                            </div>
                        </div>

                        {/* Pay Button */}
                        <button
                            onClick={handlePay}
                            disabled={processing}
                            style={{
                                width: '100%',
                                padding: '16px',
                                borderRadius: '14px',
                                background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                border: 'none',
                                color: '#0f172a',
                                fontWeight: '900',
                                fontSize: '1.05rem',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                fontFamily: 'Orbitron, sans-serif'
                            }}
                        >
                            {processing ? 'PROCESSING PAYMENT...' : `PAY ₹${totalAmount} NOW`}
                        </button>
                    </>
                ) : (
                    /* Order Completed Screen */
                    <div style={{ textAlign: 'center', padding: '10px 0' }}>
                        <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', background: 'rgba(0, 255, 136, 0.15)', border: '2px solid #00ff88', color: '#00ff88', marginBottom: '16px' }}>
                            <CheckCircle size={48} />
                        </div>
                        <h2 style={{ color: '#fff', margin: '0 0 6px 0', fontFamily: 'Orbitron, sans-serif' }}>PAYMENT SUCCESSFUL!</h2>
                        <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '20px' }}>Your games have been added to your Library & you earned <strong>+{Math.round(totalAmount / 10)} NXT Coins</strong>!</p>

                        <div style={{ padding: '14px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', marginBottom: '24px', textAlign: 'left' }}>
                            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>ORDER ID</div>
                            <div style={{ color: '#00ffcc', fontWeight: '700', fontSize: '1.1rem' }}>{completedOrder.orderId}</div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={downloadInvoice}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: 'rgba(0, 255, 204, 0.15)',
                                    border: '1px solid #00ffcc',
                                    color: '#00ffcc',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px'
                                }}
                            >
                                <Download size={18} /> Download Invoice
                            </button>
                            <button
                                onClick={onClose}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    border: 'none',
                                    color: '#0f172a',
                                    fontWeight: '900',
                                    cursor: 'pointer'
                                }}
                            >
                                GO TO LIBRARY
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default CheckoutModal;
