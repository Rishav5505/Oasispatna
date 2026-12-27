/**
 * Global Configuration for the Application
 * Store all API keys and environment specific variables here.
 */

const isDev = import.meta.env.MODE === 'development';

// Optional override, e.g. VITE_API_URL=http://localhost:5102/api
const API_URL = import.meta.env.VITE_API_URL || (isDev ? "http://localhost:5002/api" : "https://oasispatna.onrender.com/api");

const config = {
    // Backend API URL
    API_URL,
    SOCKET_URL: API_URL.replace(/\/api\/?$/, ''),

    // Payment Gateway Configuration
    PAYMENT: {
        PROVIDER: "Razorpay", // 'Razorpay' or 'Stripe'

        // Stripe Public Key (Publishable Key)
        STRIPE_PUBLIC_KEY: "", // To be provided via environment/build

        // Razorpay Key ID (public). Set VITE_RAZORPAY_KEY_ID in my-app/.env; when empty, online payment is hidden.
        RAZORPAY_KEY_ID: import.meta.env.VITE_RAZORPAY_KEY_ID || ""
    },

    // Feature Flags
    FEATURES: {
        ENABLE_NOTIFICATIONS: true,
        ENABLE_DARK_MODE: false
    }
};

export default config;
