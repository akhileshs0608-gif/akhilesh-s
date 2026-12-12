import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../../../Components/Layout/Header';
import Footer2 from '../../../Components/Layout/Footer2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCartShopping, faCheck, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { SERVER_URL } from '../../../config/config';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

const decode = (encodedText) => {
    try {
        return atob(decodeURIComponent(encodedText));
    } catch {
        return "Invalid Data";
    }
};

const HealthPackageDetail = ({ id, name, BackToCategories }) => {

    // const { id, name } = useParams();

    const categoryId = id //decode(id);
    const decodedName = name //decode(name);

    const [cartItems, setCartItems] = useState([]);
    const [packages, setPackages] = useState([]);
    const [category, setCategory] = useState(null);
    const [quoteStatus, setQuoteStatus] = useState(null);
    const navigate = useNavigate();

    const healthPackagesImage = [
        {
            id: 1,
            name: "Longevity Package",
            image: "/assets/images/HealthPacks/longevity.svg",
        },
        {
            id: 2,
            name: "Full Metabolic Pathways",
            image: "/assets/images/HealthPacks/metabolic.svg",
        },
        {
            id: 12,
            name: "Man/Woman Health Package",
            image: "/assets/images/HealthPacks/user.svg",
        },
        // {
        //     id: 4,
        //     name: "Brain Health Package",
        //     image: "/assets/images/HealthPacks/brain.svg",
        // },
        // {
        //     id: 5,
        //     name: "Beauty Package",
        //     image: "/assets/images/HealthPacks/beauty.svg",
        // },
        // {
        //     id: 6,
        //     name: "Corporate Basic Health Package",
        //     image: "/assets/images/HealthPacks/corporate2.svg",
        // },
        // {
        //     id: 7,
        //     name: "Corporate Health Package",
        //     image: "/assets/images/HealthPacks/corporate.svg",
        // },
        // {
        //     id: 8,
        //     name: "Corporate Premium Health Package",
        //     image: "/assets/images/HealthPacks/corporate3.svg",
        // },
        // {
        //     id: 9,
        //     name: "Diabetes Package",
        //     image: "/assets/images/HealthPacks/diabetes.svg",
        // },
        // {
        //     id: 10,
        //     name: "Micro Metabolic Pathways",
        //     image: "/assets/images/HealthPacks/micro.svg",
        // },
        // {
        //     id: 11,
        //     name: "Sports Health Package",
        //     image: "/assets/images/HealthPacks/sports.svg",
        // }
    ];

    useEffect(() => {
        const token = localStorage.getItem('token');

        const fetchData = async () => {
            try {
                const categoryResponse = await axios.get(`${SERVER_URL}/api/user/categories/${categoryId}`);
                if (!categoryResponse.data) throw new Error('Invalid category response');
                setCategory(categoryResponse.data);

                const packagesResponse = await axios.get(`${SERVER_URL}/api/user/packages?category_id=${categoryId}`);
                const packagesWithBadge = packagesResponse.data.map(pkg => ({
                    ...pkg,
                    badge: pkg.discount ? `${pkg.discount}% OFF` : null
                }));
                setPackages(packagesWithBadge);

                if (token) {
                    try {
                        const cartResponse = await axios.get(`${SERVER_URL}/api/user/cart`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        setCartItems(cartResponse.data);
                    } catch (cartErr) {
                        if (cartErr.response?.status === 403) {
                            localStorage.removeItem('token');
                            toast.error('Session expired. Please log in again.');
                            navigate('/login');
                        } else {
                            toast.error('Failed to load cart data.');
                        }
                    }
                }
            } catch (err) {
                if (err?.response.status === 403) {
                    toast.error('Session Expired. Login again');
                    navigate('/login')
                }
                const message = err.response?.data?.error || 'Failed to load data. Please try again later.';
                toast.error(message);
            }

            try {
                const quoteRes = await axios.get(`${SERVER_URL}/api/user/active-quote`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (quoteRes.data.available) {
                    setQuoteStatus(quoteRes.data.available);
                }
            } catch (err) {
                if (err?.response.status === 403) {
                    toast.error('Session Expired. Login again');
                    navigate('/login')
                }
                console.warn("No active quote found or failed to fetch quote");
            }
        };

        fetchData();
    }, [navigate]);

    const togglePackage = async (packageId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.warn('Please log in to add items to your cart.');
            navigate('/login');
            return;
        }

        try {
            if (cartItems.includes(packageId)) {
                const response = await axios.post(`${SERVER_URL}/api/user/cart/remove`, { category_id: categoryId, package_id: packageId }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.status === 200) {
                    setCartItems(cartItems.filter(id => id !== packageId));
                } else {
                    toast.error(response.data.error || 'Failed to remove item.');
                }
            } else {
                const response = await axios.post(`${SERVER_URL}/api/user/cart/add`, { category_id: categoryId, package_id: packageId, amount: 0 }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.status === 201) {
                    setCartItems([...cartItems, packageId]);
                } else {
                    toast.error(response.data.error || 'Failed to add item.');
                }
            }
        } catch (err) {
            const message = err.response?.data?.error || 'Failed to update cart.';
            toast.error(message);

            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
            }
        }
    };
// Handle Add/Remove All Packages for a Category
const handleAddAllToCart = async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    toast.warn('Please log in to add items to your cart.');
    navigate('/login');
    return;
  }

  const allPackageIds = packages.map(pkg => pkg.package_id);
  const allAdded = allPackageIds.every(id => cartItems.includes(id));

  try {
    if (allAdded) {
      // 🔴 Remove all packages from cart
      await Promise.all(
        allPackageIds.map(id =>
          axios.post(
            `${SERVER_URL}/api/user/cart/remove`,
            { category_id: categoryId, package_id: id },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        )
      );
      setCartItems(prev => prev.filter(id => !allPackageIds.includes(id)));
      toast.success('All packages removed from cart.');
    } else {
      // 🟢 Add all packages to cart
      await Promise.all(
        allPackageIds.map(id =>
          axios.post(
            `${SERVER_URL}/api/user/cart/add`,
            { category_id: categoryId, package_id: id, amount: 0 },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        )
      );
      setCartItems(prev => [...new Set([...prev, ...allPackageIds])]);
      toast.success('All packages added to cart.');
    }
  } catch (err) {
    const message = err.response?.data?.error || 'Failed to update cart.';
    toast.error(message);

    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      navigate('/login');
    }
  }
};

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="pt-15 w-full max-w-7xl mx-auto relative">
                <button
                    onClick={() => BackToCategories()}
                    className="absolute top-4 left-4 flex items-center text-black hover:text-gray-200 z-10"
                >
                    <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
                    <span className="hidden md:inline">Back</span>
                </button>
                <div className="w-[95%] md:w-[90%] mx-auto mx-2 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px] rounded-lg">
                    <div className="bg-[#0a3f73] text-white rounded-lg h-full ">
                        <div
                            className="max-w-6xl mx-auto flex h-68 bg-cover bg-center rounded-lg"
                            style={{ backgroundImage: "url(/assets/images/HealthPacks/bg.svg)" }}
                        >
                            <div className="w-[60%] md:w-[50%] mx-auto flex flex-col justify-center items-start h-full">
                                <p className="text-xl md:text-4xl text-left text-white mb-2">
                                    {category?.category_name || decodedName}
                                </p>
                                <div className="bg-[#48b0e4] w-14 h-0.5 mb-2" />
                                <p className="mt-2 text-sm">
                                    {category?.description}
                                </p>
                            </div>
                            <div className="w-[35%] h-full flex-shrink-0">
                                <div className="rounded-r-lg overflow-hidden">
                                    <img
                                        src={healthPackagesImage[categoryId ? categoryId - 1 : 0]?.image}
                                        alt={healthPackagesImage[categoryId ? categoryId - 1 : 0]?.name}
                                        className="w-full h-68 object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <div className="bg-white py-3">
                    <div className="max-w-6xl mx-auto px-6 text-center">
                        <p className="text-lg text-[#0C4E91] font-semibold">
                            Get <span className="text-red-600 text-xl font-bold">50% off</span> From Your Second Product Onwards —
                            <span className="text-red-600 text-xl font-bold"> No Limits!</span>
                        </p>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto py-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {packages.map((pkg) => (
                            <div
                                key={pkg.package_id}
                                className={`${cartItems.includes(pkg.package_id)
                                    ? 'bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px]'
                                    : ''
                                    } shadow-md rounded-lg`}
                            >
                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden relative h-full p-3 flex flex-col justify-between">
                                    {pkg.badge && (
                                        <div className="absolute top-0 right-0 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white text-xs px-2 py-1 rounded-md font-medium z-10">
                                            {pkg.badge}
                                        </div>
                                    )}
                                    <div
                                        className="bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] p-3 relative bg-cover bg-center rounded-lg"
                                        style={{ backgroundImage: "url(/assets/images/HealthPacks/bg2.svg)" }}
                                    >
                                        <div className="bg-white/15 backdrop-blur border border-white/70 bg-opacity-20 rounded-lg p-4 flex items-center justify-center shadow-lg rounded-lg">
                                            <img src="/assets/images/HealthPacks/mockup.svg" className="rounded-lg" alt="Package Mockup" />
                                        </div>
                                    </div>
                                    <div className="p-2 flex flex-col justify-between h-full">
                                        <div>
                                            <p className="font-semibold px-3 mb-3 text-[#0C4E91]">{pkg.name}</p>
                                            <div className="text-sm text-black space-y-1 mb-1 px-0">
                                                {pkg.features.map((feature, index) => (
                                                    <p key={index} className="flex items-start">
                                                        <span className="text-[#FFCF00] font-bold text-lg mr-2">
                                                            <FontAwesomeIcon icon={faCheck} />
                                                        </span>
                                                        {feature}
                                                    </p>
                                                ))}
                                            </div>
                                        </div>
                                        
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
{category && (
  <div className="mt-8 p-4 bg-white rounded-xl shadow-md border border-gray-200 text-center">
    {/* Price Info */}
    <div className="mb-4">
      <p className="text-lg font-semibold text-[#0C4E91]">
        <span className="line-through text-gray-400 mr-2 text-base">
          AED {category.original_price?.toLocaleString('en-AE')}
        </span>
        <span className="text-[#0C4E91] text-xl font-bold">
          AED {category.selling_price?.toLocaleString('en-AE')}
        </span>
      </p>

      {category.discount && (
        <p className="text-sm font-medium text-green-600">
          You save {parseFloat(category.discount).toFixed(2)}% on this category!
        </p>
      )}
    </div>

    {/* Add All / Remove All Button */}
    <button
      onClick={handleAddAllToCart}
      className={`w-full py-3 rounded-xl text-white text-base font-semibold transition-all
        ${packages.every(pkg => cartItems.includes(pkg.package_id))
          ? 'bg-gradient-to-r from-red-500 to-red-700 hover:opacity-90'
          : 'bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] hover:opacity-90'
        }`}
    >
      <FontAwesomeIcon icon={faCartShopping} className="mr-2" />
      {packages.every(pkg => cartItems.includes(pkg.package_id))
        ? 'Remove All from Cart'
        : 'Add All to Cart'}
    </button>
  </div>
)}



                <div className="fixed bottom-6 right-6">
                    <div
                        className="cursor-pointer w-14 h-14 flex justify-center items-center rounded-full shadow-lg transition-colors text-white"
                        style={{ background: 'radial-gradient(69.51% 69.51% at 50% 50%, #48B0E4 0%, #0C4E91 100%)' }}
                    >
                        <FontAwesomeIcon icon={faCartShopping} onClick={() => { navigate("/user/cart-page") }} className="text-lg" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HealthPackageDetail;
