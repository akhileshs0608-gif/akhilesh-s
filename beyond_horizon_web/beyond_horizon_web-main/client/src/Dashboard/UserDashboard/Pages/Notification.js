import React, { useEffect, useState } from 'react';
import DashboardLayout from '../DashboardLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Notification() {
    const [active, setActive] = useState('div1');
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const handleActiveTab = (tab) => {
        setActive(tab);
    };

    const Tabs = [
        { id: 'div1', label: 'All' },
        { id: 'div2', label: 'Alerts' },
        { id: 'div3', label: 'Payments' },
        { id: 'div4', label: 'consent form sign' },
        { id: 'div5', label: 'questionnaire Form' },
        { id: 'div6', label: 'new report uploaded' },
        { id: 'div7', label: 'consultation upcoming' },
    ];

    const fetchNotifications = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error("You are not logged in");
            setLoading(false);
            return;
        }

        try {
            const res = await axios.get(`${SERVER_URL}/api/user/user-notifications`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log("Notifications response:", res.data);

            if (res.data.success && res.data.data) {
                const response = res.data.data;
                const normalized = Array.isArray(response) ? response : [response];
                console.log('Normalized notifications:', normalized);
                setNotifications(normalized.filter(n => n && typeof n === 'object'));
            } else {
                setNotifications([]);
            }
        } catch (err) {
            console.error("Notification fetch error:", err);
            if (err?.response?.status === 403) {
                toast.error('Session Expired. Login again');
                navigate('/login');
            }
            toast.error("Error fetching notifications");
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    // Function to get filtered notifications based on active tab
    const getFilteredNotifications = () => {
        if (active === 'div1') {
            return notifications;
        }
        
        const activeTabLabel = Tabs.find(tab => tab.id === active)?.label;
        if (!activeTabLabel) return notifications;
        
        return notifications.filter(n => {
            // Handle different possible category field names
            const category = n?.category || n?.type || '';
            return category.toLowerCase() === activeTabLabel.toLowerCase();
        });
    };

    // Function to get count for each tab
    const getCountForTab = (tabLabel) => {
        if (tabLabel === 'All') {
            return notifications.length;
        }
        
        return notifications.filter(n => {
            const category = n?.category || n?.type || '';
            return category.toLowerCase() === tabLabel.toLowerCase();
        }).length;
    };

    return (
        <DashboardLayout>
            <div className='p-[20px]'>
                <div className='pb-5'>
                    <p className="text-xl font-medium mb-6 text-black">Notifications</p>
                    <div className='rounded-xl shadow-md shadow-black/25'>
                        <div className='bg-[#FBF9F7] px-3 py-2 rounded-t-xl flex justify-evenly gap-3 overflow-x-auto'>
                            {Tabs.map(({ id, label }) => {
                                const count = getCountForTab(label);

                                return (
                                    <div 
                                        key={id} 
                                        onClick={() => handleActiveTab(id)}
                                        className={`cursor-pointer text-black capitalize text-sm font-medium px-2 py-1 rounded flex items-center gap-2 whitespace-nowrap lg:whitespace-normal ${
                                            active === id ? 'bg-white shadow-sm' : ''
                                        }`}
                                    >
                                        {count > 0 && (
                                            <span className='text-white w-4 h-4 bg-[#ff0000] grid place-content-center rounded-full text-xs'>
                                                {count}
                                            </span>
                                        )}
                                        {label}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="rounded-b-xl py-2 px-3 px-lg-5 bg-white space-y-4 divide-y-1 lg:divide-y-0 divide-black/10 min-h-[200px]">
                            {loading ? (
                                <p className="text-center py-6">Loading notifications...</p>
                            ) : getFilteredNotifications().length === 0 ? (
                                <p className="text-center py-6">
                                    {active === 'div1' 
                                        ? "No notifications available." 
                                        : `No ${Tabs.find(tab => tab.id === active)?.label} notifications.`
                                    }
                                </p>
                            ) : (
                                getFilteredNotifications()
                                    .map((note, index) => {
                                        if (!note || !note.title || !note.description) return null;

                                        return (
                                            <div key={index} className='flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-6 py-2'>
                                                <div className='flex items-center gap-3 lg:gap-4'>
                                                    <div className='bg-gradient-to-b from-[#48AFE3] to-[#0A4E92] w-6 lg:w-10 h-6 lg:h-10 text-xs lg:text-base rounded-full grid place-content-center'>
                                                        <FontAwesomeIcon icon={faBell} className='text-white' />
                                                    </div>
                                                    <div>
                                                        <p className='mb-0 text-black font-medium text-lg'>{note.title}</p>
                                                        <p className='mb-0 text-sm'>{note.description}</p>
                                                        <p className='text-xs 2xl:text-sm mb-0 mt-1'>
                                                            {note.created_at 
                                                                ? new Date(note.created_at).toLocaleString()
                                                                : 'No date'
                                                            }
                                                        </p>
                                                        <span className="text-xs bg-gray-100 px-2 py-1 rounded mt-1 inline-block">
                                                            Category: {note.category || note.type || 'Uncategorized'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <button 
                                                        onClick={() => { 
                                                            if (note.route) {
                                                                navigate(note.route);
                                                            } else {
                                                                toast.error("No route specified for this notification");
                                                            }
                                                        }} 
                                                        className='px-6 py-2 gradient-bg-bh rounded-4 text-white uppercase text-sm'
                                                    >
                                                        View
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}