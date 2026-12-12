import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeItem, setActiveItem] = useState('Dashboard');
  const navigate = useNavigate();

  const menuItems = [
   { name: "Dashboard", path: "/consultation-dashboard" },
  { name: "My Profile", path: "/my-profile" },
  { name: "Availability", path: "/availability" },
  { name: "Messages", path: "/consult-chat" },
  { name: "Reports", path: "/consultation-report" },
  // { name: "Notifications", path: "" },
  { name: "Change Password", path: "/consultant-update-password" },
  ];

  const handleItemClick = (itemName) => {
    setActiveItem(itemName);
    navigate(menuItems.find(item => item.name === itemName).path);
  };

  const location = useLocation();

  const pathToItemName = {};
  menuItems.forEach(item => {
    pathToItemName[item.path] = item.name;
  });

  React.useEffect(() => {
    const currentItem = pathToItemName[location.pathname];
    if (currentItem) {
      setActiveItem(currentItem);
    }
  }, [location.pathname]);


  return (
    <div className='relative flex-grow'>
      <button
        className={` lg:hidden absolute left-5 top-5 z-10 text-gray-600 transition-opacity duration-300 ${isOpen ? ' opacity-0 ' : ' opacity-100  '
          } `}
        onClick={() => setIsOpen(true)}
      >
        <i className="fas fa-bars text-xl"></i>
      </button>

      <div className=' lg:block hidden h-full  w-[100%]'>
        <div className={`w-[100%] z-50 bg-white shadow-sm h-full flex flex-col py-6 `}>
          <nav className="w-full flex flex-col space-y-2 ">
            {menuItems.map((item) => (
              <div
                key={item.name}
                onClick={() => handleItemClick(item.name)}
                className={`
                  px-7 py-2 cursor-pointer transition-all duration-200 flex items-center space-x-3
                  ${activeItem === item.name
                    ? ' bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white font-semibold'
                    : ' text-black hover:bg-gray-50 hover:text-blue-500'
                  }
                `}
              >
                <span className=" ">{item.name}</span>
              </div>
            ))}
          </nav>


        </div>
      </div>

      <div className=' lg:hidden block '>
        <div className={`z-50 absolute left-0 bg-white shadow-sm min-h-screen flex flex-col py-3 transition-transform duration-300 ${isOpen ? ' translate-x-0 w-56 ' : ' -translate-x-[200px] lg:translate-x-0'
          }`}>
          <button
            className="lg:hidden mb-3 self-end pr-4"
            onClick={() => setIsOpen(false)}
          >
            <i className="fas fa-times text-xl text-gray-600"></i>
          </button>
          <nav className="w-full flex flex-col">
            {menuItems.map((item) => (
              <div
                key={item.name}
                onClick={() => handleItemClick(item.name)}
                className={`
                  px-7 py-2.5 cursor-pointer transition-all duration-200 flex items-center space-x-3
                  ${activeItem === item.name
                    ? ' bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white'
                    : ' text-black hover:bg-gray-50 hover:text-blue-500'
                  }
                `}
              >
                <span className=" ">{item.name}</span>
              </div>
            ))}
          </nav>


        </div>
      </div>

    </div>
  );
};

export default Sidebar;