import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMinus,
  faPlus,
  faXmark,
  faCircleCheck,
  faCircleXmark,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export default function InvoiceSummary({
  onClose,
  quoteItems,
  selectedQuote,
  onAmountChange,
  onApprove,
  onReject,
  isQuoteReview,
}) {
  console.log(quoteItems);

  const [items, setItems] = useState(
    quoteItems.map((item) => ({
      id: item.id,
      name: item.package_name,
      price: item.price || "",
      quantity: 1,
      image: "/assets/images/HealthPacks/mockup.svg",
    }))

  );

  const handlePriceChange = (id, value) => {
    if (isQuoteReview) {
      onAmountChange(id, value);
      setItems(
        items.map((item) =>
          item.id === id ? { ...item, price: value } : item
        )
      );
    }
  };

  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      (isQuoteReview
        ? parseFloat(item.price || 0) * item.quantity
        : item.price * item.quantity),
    0
  );
  const salesTaxRate = 6.5;
  const salesTax = (subtotal * salesTaxRate) / 100;
  const shippingFee = 0;
  const total = subtotal + salesTax + shippingFee;

  const isFinalized =
    selectedQuote?.status === "quoted" ||
    selectedQuote?.status === "rejected" ||
    selectedQuote?.status === "cancelled";

  return (
    <div className="max-w-lg mx-auto bg-white md:p-6 p-3 rounded-lg shadow-lg relative">
      <div className="w-full flex justify-end">
        <button onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>
      <p className="text-xl font-bold text-gray-800 mb-8">
        Quote Review
      </p>


      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="w-14 h-14 p-2 bg-gradient-to-b from-[#48B0E4] to-[#0C4E91] rounded-sm flex items-center justify-center">
              <img src={item.image} alt={item.name} />
            </div>
            <div className="flex-1">
              <p className="mb-0 font-medium text-sm leading-tight">
                {item.name}
              </p>

              {isQuoteReview && (
                <div className="mt-2">
                  <label className="font-medium text-sm mr-2">Amount ($) {" "}</label>
                  <input
                    type="number"
                    placeholder="Enter the amount"
                    value={item.price}
                    onChange={(e) => handlePriceChange(item.id, e.target.value)}
                    className="w-50 border border-gray-300 rounded-md px-2 py-1 mt-1 ml-2"
                    disabled={!isQuoteReview} // Disable input if not pending
                  />
                </div>
              )}
            </div>
            {!isQuoteReview && (
              <div className="text-right">
                <div className="bg-[#F9F9F9] border border-[#F9F9F9] px-3 py-1 rounded text-sm font-medium text-[#083B6B]">
                  ${item.price.toLocaleString()}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="md:w-[80%] ml-auto space-y-3 pt-6 text-sm font-medium text-[#6C6C6C]">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Sales tax ({salesTaxRate}%)</span>
          <span>${salesTax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping Fee</span>
          <span className="text-[#48B0E4] font-medium">FREE</span>
        </div>
        <div className="flex justify-between text-base font-semibold pt-2 border-t">
          <span>Total due</span>
          <span className="text-[#0C4E91]">
            ₹{total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        {isQuoteReview ? (
          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={onReject}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-md transition-colors"
            >
              Reject Quote
            </button>
            <button
              onClick={onApprove}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md transition-colors"
            >
              Approve Quote
            </button>
          </div>
        ) : (
          <p className="text-center mt-6 text-gray-600 font-medium">
            This quote has been <span className="font-bold">{selectedQuote?.status}</span>.
          </p>
        )}

      </div>
    </div>
  );
}