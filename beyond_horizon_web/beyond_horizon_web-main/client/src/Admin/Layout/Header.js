import { faDoorOpen } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';

export default function Header() {

    const [isLogout, setLogout] = useState(false)
    const navigate = useNavigate();

    const handleOut = () => {
        setLogout(!isLogout)
    }

    useEffect(() => {
        if (isLogout) {
            const timer = setTimeout(() => {
                setLogout(false);
            }, 5000);

            return () => clearTimeout(timer);
        }
    },[isLogout]);

    const handleLogout = () => {
        localStorage.removeItem('isAdminAuthenticated');
        localStorage.removeItem('adminToken');
       

        navigate('/admin/login');
    };

    return (
        <header className='header-padding bg-[]  d-flex justify-content-between align-items-center px-4 bg-cover bg-[#191F24] bg-no-repeat' style={{backgroundImage:'url("/assets/images/adminheader.svg")'}}>
            <a className='col-lg-3 sidebar-visible' href="/">
                <img src="/assets/images/logonew.svg" alt="Logo" />
            </a>
            <div className='col-12 col-lg-9 text-white d-flex justify-content-between align-items-center'>
                <div className='ps-3'>
                    <h1 className='fs-5 text-white mb-0'>Dashboard</h1>
                    <p className='mb-0'>My activity</p>
                </div>
                <div className='d-flex justify-content-end position-relative'>
                    <div className='d-flex align-items-center gap-2' style={{ cursor: 'pointer' }} onClick={handleOut}>
                        <img src='/assets/images/user.svg' className='bg-white' style={{ width: '50px', height: '50px', borderRadius: '50%' }}></img>
                        <p className='mb-0 fw-semibold'>Admin</p>
                    </div>
                    {isLogout && (
                        <div className='fade-animate position-absolute bg-white rounded px-3 py-2 border' style={{ bottom: '-50px', left: '50%', transform: 'translateX(-50%)' }}>
                            <a className='text-black d-flex align-items-center gap-1' style={{ cursor: 'pointer' }} onClick={handleLogout}>
                                <FontAwesomeIcon icon={faDoorOpen} /> Logout
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
