import React, { useState } from 'react';
import { IoMenu, IoCloseSharp } from "react-icons/io5";
import { motion } from 'framer-motion'

const Header = () => {
    const [menuBar, setMenuBar] = useState(false);
    const menuItems = ["Company", "Features", "Resources", "Docs"];

    return (
        <header className='fixed left-0 right-0 z-50 flex justify-between items-center py-4 px-4 lg:px-20'>

            <motion.h1
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                    type: "spring",
                    stiffness: 40,
                    damping: 25,
                    delay: 0.3,
                    duration: 1.2
                }}
                className='text-3xl md:text-4xl lg:text-5xl font-light m-0 z-50'>
                <a href="#">Portfolio</a>
            </motion.h1>

            {/* Desktop navigation */}
            <nav className='hidden md:flex items-center gap-12'>
                {menuItems.map((item, index) => (
                    <motion.a
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: 100,
                            damping: 20,
                            delay: 0.7 + index * 0.2
                        }}
                        key={index}
                        className='text-base tracking-wider transition-colors hover:text-gray-300 z-50'
                        href={`#${item.toLowerCase()}`}
                    >
                        {item}
                    </motion.a>
                ))}
            </nav>

            {/* social icons */}
            <div className='md:flex hidden items-center space-x-4'>
                <a href=""></a>
            </div>

            {/* Mobile menu Btn */}
            <button
                className='md:hidden z-50 p-2'
                onClick={() => setMenuBar(!menuBar)}
            >
                {menuBar ? <IoCloseSharp size={35} /> : <IoMenu size={35} />}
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