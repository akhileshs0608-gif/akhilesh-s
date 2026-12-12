import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SERVER_URL, STRIPE_PUBLIC_KEY } from '../../../config/config';

function Payment() {
    const [popup, setPopup] = useState({ show: false, success: false, message: '' });
    const location = useLocation();

    useEffect(() => {
        const verifyPayment = async () => {
            const query = new URLSearchParams(location.search);
            const sessionId = query.get('session_id');

            if (sessionId) {
                try {
                    const response = await fetch(`${SERVER_URL}/api/user/payment/verify-session`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ sessionId }),
                    });

                    const { paymentIntent } = await response.json();

                    if (paymentIntent) {
                        if (paymentIntent.status === 'succeeded') {
                            setPopup({
                                show: true,
                                success: true,
                                message: 'Payment successful! Thank you for your purchase.',
                            });

                            await fetch(`${SERVER_URL}/api/user/payment/save-transaction`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    paymentIntentId: paymentIntent.id,
                                    amount: paymentIntent.amount,
                                    currency: paymentIntent.currency,
                                    status: paymentIntent.status,
                                }),
                            });
                        } else {
                            setPopup({
                                show: true,
                                success: false,
                                message: 'Payment failed. Please try again.',
                            });
                        }
                    }

                    // Clear URL parameters
                    window.history.replaceState({}, document.title, '/');
                } catch (error) {
                    setPopup({
                        show: true,
                        success: false,
                        message: 'An error occurred. Please try again.',
                    });
                }
            }
        };

        verifyPayment();
    }, [location]);

    const closePopup = () => {
        setPopup({ show: false, success: false, message: '' });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all hover:scale-105">
                <h1 className="text-3xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-6">
                    Secure Checkout
                </h1>
                <div className="space-y-6">
                    <div className="text-center">
                        <p className="text-gray-700 font-medium">Purchase a Sample Product</p>
                        <p className="text-2xl font-bold text-green-600">$10.00</p>
                    </div>
                    <CheckoutButton />
                </div>
            </div>
            {popup.show && <Popup {...popup} onClose={closePopup} />}
        </div>
    );
}

const CheckoutButton = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleCheckout = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`${SERVER_URL}/api/user/payment/create-checkout-session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: 1000, // $10.00 in cents
                    currency: 'usd',
                }),
            });

            const { sessionId } = await response.json();

            const stripe = await window.Stripe(STRIPE_PUBLIC_KEY);
            const { error } = await stripe.redirectToCheckout({ sessionId });

            if (error) {
                setError(error.message);
                setLoading(false);
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-md"
            >
                {loading ? 'Processing...' : 'Pay with Stripe'}
            </button>
            {error && <div className="text-red-500 text-sm text-center">{error}</div>}
        </div>
    );
};

const Popup = ({ success, message, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className={`bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl transform transition-all ${success ? 'border-4 border-green-500' : 'border-4 border-red-500'}`}>
                <h2 className={`text-2xl font-bold mb-4 text-center ${success ? 'text-green-600' : 'text-red-600'}`}>
                    {success ? 'Success!' : 'Failed!'}
                </h2>
                <p className="text-gray-700 text-center mb-6">{message}</p>
                <button
                    onClick={onClose}
                    className={`w-full py-2 rounded-lg font-semibold text-white ${success ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} transition-all duration-300`}
                >
                    Close
                </button>
            </div>
        </div>
    );
};

export default Payment;


