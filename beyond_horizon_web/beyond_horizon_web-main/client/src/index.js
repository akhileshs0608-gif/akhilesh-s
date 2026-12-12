import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import './index.css';
import reportWebVitals from './reportWebVitals';
import Routers from './Routes/route';
import { Toaster } from 'react-hot-toast';

import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { bscTestnet, bsc } from "@reown/appkit/networks";
import { CartProvider } from './context/CartContext';


const projectId = "49ae629562dfc58979aa937bff1d2ccd";

const networks = [bscTestnet, bsc];
const metadata = {
  name: "Precision Genomic Healthcare Platform | Beyond Horizon",
  description: "Beyond Horizon positions itself as UAE's one of the top-notch genomic health business platforms, delivering genomic healthcare solutions powered by transforming personalized medicine, preventive care and wellness.",
  url: "https://www.bhcl.ae/",
  icons: ["https://bhcl.ae/assets/images/icons/BH.png"],
};

createAppKit({
  adapters: [new EthersAdapter()],
  networks,
  metadata,
  projectId,
  features: {
    analytics: true, // Optional - defaults to your Cloud configuration
  },
});


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <CartProvider>

  <Router>
    <Toaster toastOptions={{ style: { maxWidth: '100%', }, }} />
    <Routers />
  </Router>
    </CartProvider>

);

reportWebVitals();