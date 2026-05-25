import React, { useState } from 'react';
import { Menu, XIcon } from 'lucide-react';

const Header = () => {
    const [menuBar, setMenuBar] = useState(false);
    const menuItems = ["Company", "Features", "Resources", "Docs"];

    return (
        <header className='flex justify-between items-center py-4 px-4 lg:px-20'>

            <h1 className='text-3xl md:text-4xl lg:text-5xl font-light m-0 z-50'>
                <a href="#">Portfolio</a>
            </h1>

            {/* Desktop navigation */}
            <nav className='hidden md:flex items-center gap-12'>
                {menuItems.map((item, index) => (
                    <a
                        key={index}
                        className='text-base tracking-wider transition-colors hover:text-gray-300 z-50'
                        href={`#${item.toLowerCase()}`}
                    >
                        {item}
                    </a>
                ))}
            </nav>

            {/* Mobile menu Btn */}
            <button
                className='md:hidden z-50 p-2'
                onClick={() => setMenuBar(!menuBar)}
            >
                {menuBar ? <XIcon size={35} /> : <Menu size={35} />}
            </button>

            {/* Mobile menu sideBar (Animated) */}
            <div className={`fixed inset-0 md:hidden z-40 bg-black/80 backdrop-blur-md pt-32 shadow-2xl transition-transform
                     duration-300 ease-in-out ${menuBar ? 'translate-x-0' : 'translate-x-full'}`}>

                <nav className='flex flex-col items-center gap-8'>
                    {menuItems.map((item, index) => (
                        <a
                            key={index}
                            className='text-2xl tracking-wider transition-colors hover:text-gray-300 z-50'
                            href={`#${item.toLowerCase()}`}
                            onClick={() => setMenuBar(false)} // Closes menu on click
                        >
                            {item}
                        </a>
                    ))}
                </nav>
            </div>

        </header>
    );
}

export default Header;