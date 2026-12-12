import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCheck,
  faCircleCheck,
  faCircleXmark,
  faCircleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import Header from '../../Components/Layout/Header';
import Footer2 from '../../Components/Layout/Footer2';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../../config/config';
import toast from 'react-hot-toast';

const AdminCart = () => {
  const [quote, setQuote] = useState(null);
  const [quoteItems, setQuoteItems] = useState([]);
  const navigate = useNavigate();
  const { quoteId } = useParams();

  const isFinalized = quote?.status === 'quoted' || quote?.status === 'rejected' || quote?.status === 'cancelled';

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          `${SERVER_URL}/api/admin/fetch-quote?quoteId=${quoteId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log(res);

        if (res.data.success) {
          setQuote(res.data.quote);
          const itemsWithAmount = res.data.items.map((item) => ({
            ...item,
            price: item.price ?? '',
          }));
          setQuoteItems(itemsWithAmount);
        }
      } catch (err) {
        console.error('Failed to fetch quote details', err);
      }
    };

    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId]);

  const handleAmountChange = (itemId, newAmount) => {
    setQuoteItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId ? { ...item, price: newAmount } : item
      )
    );
  };

  const handleApprove = async () => {
    const allValid = quoteItems.every(
      (item) => item.price && parseFloat(item.price) > 0
    );
    if (!allValid) {
      toast.error('Please enter a valid amount for all items.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const items = quoteItems.map((item) => ({
        item_id: item.id,
        price: parseFloat(item.price),
      }));

      const res = await axios.post(
        `${SERVER_URL}/api/admin/quote-approve/${quoteId}`,
        { items },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success('Quote approved!');
        navigate('/admin/notification');
      }
    } catch (err) {
      console.error('Approval failed', err);
    }
  };

  const handleReject = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${SERVER_URL}/api/admin/quote-reject/${quoteId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.error('Quote rejected!');
        navigate('/admin/notification');
      }
    } catch (err) {
      console.error('Rejection failed', err);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <Header />
      <div className="w-[95%] md:w-[90%] mx-auto pt-28 max-w-7xl">
        <div className="pb-5">
          <button onClick={() => navigate('/admin/notification')}>
            <p className="mb-0 text-[#0C4E91] font-bold">
              <span className="mr-3">
                <FontAwesomeIcon icon={faArrowLeft} />
              </span>
              Notification
            </p>
          </button>
        </div>

        {/* Status Banner */}
        {quote?.status === 'quoted' && (
          <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faCircleCheck} />
            <p className="mb-0 font-semibold">Quote has been approved.</p>
          </div>
        )}
        {quote?.status === 'rejected' && (
          <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faCircleXmark} />
            <p className="mb-0 font-semibold">Quote has been rejected.</p>
          </div>
        )}
        {quote?.status === 'pending' && (
          <div className="bg-yellow-100 text-yellow-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faCircleExclamation} />
            <p className="mb-0 font-semibold">Quote is submitted and pending review.</p>
          </div>
        )}

        {/* Gradient Card */}
        {/* <div className="mx-2 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px] rounded-lg">
          <div className="bg-[#0a3f73] text-white rounded-lg h-full">
            <div
              className="max-w-6xl mx-auto flex h-68 bg-cover bg-center rounded-lg"
              style={{ backgroundImage: "url(/assets/images/HealthPacks/bg.svg)" }}
            >
              <div className="w-[60%] mx-auto flex flex-col justify-center items-start h-full">
                <p className="text-xl md:text-4xl text-left text-white mb-2">Admin Cart</p>
                <div className="bg-[#48b0e4] w-14 h-0.5 mb-2" />
              </div>
              <div className="w-[25%] h-full flex-shrink-0">
                <div className="rounded-r-lg overflow-hidden">
                  <img
                    src="/assets/images/HealthPacks/user.svg"
                    alt="Health Professional"
                    className="w-full h-68 object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div> */}

        {/* Quote Info */}
        {quote && (
          <div className="bg-white p-4 mt-6 rounded-lg shadow-md">
            <p><strong>User ID:</strong> {quote.user_id}</p>
            <p><strong>Status:</strong> {quote.status}</p>
            <p><strong>Created At:</strong> {new Date(quote.created_at).toLocaleString()}</p>
          </div>
        )}

        {/* Package Cards */}
        <div className="max-w-6xl mx-auto py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {quoteItems.map((pkg) => (
              <div key={pkg.item_id} className="shadow-md rounded-lg bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px]">
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden relative h-full p-3 flex flex-col justify-between">
                  <div
                    className="bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] p-3 relative bg-cover bg-center rounded-lg"
                    style={{ backgroundImage: "url(/assets/images/HealthPacks/bg2.svg)" }}
                  >
                    <div className="bg-white/15 backdrop-blur border border-white/70 bg-opacity-20 rounded-lg p-4 flex items-center justify-center shadow-lg">
                      <img src="/assets/images/HealthPacks/mockup.svg" className="rounded-lg" />
                    </div>
                  </div>

                  <div className="p-2 flex flex-col justify-between h-full">
                    <div>
                      <p className="font-semibold px-3 mb-3 text-[#0C4E91]">{pkg.package_name}</p>
                      <div className="text-sm text-black space-y-1 mb-2 px-0">
                        <p className="flex items-start">
                          <span className="text-[#FFCF00] font-bold text-lg mr-2">
                            <FontAwesomeIcon icon={faCheck} />
                          </span>
                          {pkg.description || "This package includes various features."}
                        </p>
                      </div>
                      <div className="px-3 mt-2">
                        <label className="text-sm text-black">Amount ($)</label>
                        <input
                          type="number"
                          value={pkg.price}
                          onChange={(e) => handleAmountChange(pkg.id, e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-2 py-1 mt-1"
                          disabled={isFinalized}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          {!isFinalized && (
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={handleReject}
                className="bg-red-500 text-white px-4 py-2 rounded-md"
              >
                Reject
              </button>
              <button
                onClick={handleApprove}
                className="bg-green-600 text-white px-4 py-2 rounded-md"
              >
                Approve
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer2 />
    </div>
  );
};

export default AdminCart;
