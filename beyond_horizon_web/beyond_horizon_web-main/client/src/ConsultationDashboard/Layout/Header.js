import { faCartShopping } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const Header = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [kitNumber, setKitNumber] = useState('');

  const menuRef = useRef();

  useEffect(() => {
    const token = localStorage.getItem('consultantToken');
    if(!token){
      navigate('/consultantLogin');
    }
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if(decoded?.role){
          setRole(decoded.role);
        }
        console.log('Decoded Token:', decoded);
        if (decoded?.email) {
          const email = decoded.email;
          const truncated = email.length > 16 ? email.substring(0, 10) + '...' : email;
          setUserEmail(truncated);
          setName(decoded.username || 'User');
          setKitNumber(decoded.kit_number)
        }
      } catch (err) {
        console.error('Failed to decode token', err);
      }
    }
  }, []);

  const handleToggleMenu = () => {
    setMenuOpen(prev => !prev);
  };
  if(!localStorage.getItem('consultantToken')){
    navigate('/consultantLogin');
  }
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/consultantLogin');
  };

  return (
    <div className='bg-[#191F24] w-full'>
      <header
        style={{ background: 'radial-gradient(23.75% 352.5% at 65.28% 270%, #0D4F8F 0%, rgba(115, 115, 115, 0) 100%)', }}
        className='shadow-sm px-6 py-2 flex flex-col lg:flex-row items-center justify-between text-white'>
        <div className='flex items-center w-[100%] lg:w-[20%]'>
          <img
            onClick={() => navigate('/')}
            src='/assets/images/logonew.svg'
            alt='Logo'
            className='hidden lg:block cursor-pointer w-9/12'
          />
        </div>

        <div className='flex items-center justify-between w-[100%] lg:w-[80%]'>
          <div>
            <p className='text-lg font-semibold text-white mb-0'>Dashboard</p>
            <p className='text-[#9C9C9C] text-sm mb-0'>My Activity</p>
          </div>

          <div className='flex gap-10'>
            

            <div className='flex items-center gap-5 relative'>

              <div className='relative' ref={menuRef}>
                <div
  className="flex items-center space-x-2 cursor-pointer"
  onClick={handleToggleMenu}
>
  <img
    src="/assets/images/user.svg"
    alt="User"
    className="w-10 h-10 text-xs rounded-full object-cover"
  />

  <div className="flex flex-col leading-tight">
    <span className="font-medium text-base">
      {name || 'User'}
    </span>
    <span className="text-sm text-gray-500">
      {role || 'Consultant'}
    </span>
  </div>
</div>


                {menuOpen && (
                  <div className='absolute right-0 mt-2 bg-white text-black rounded-lg shadow-lg py-2 w-30 z-50'>
                    <button
                      onClick={handleLogout}
                      className='w-full text-left px-4 py-1 hover:bg-gray-100'
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </header>
    </div>
  );
};

export default Header;
