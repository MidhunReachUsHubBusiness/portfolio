import React from 'react';

const Footer = () => {
    return (
        <footer className='flex justify-center items-center h-20 w-full bg-slate-950 border-y border-slate-700'>
            <p>&copy; {new Date().getFullYear()} Midhun M. All rights reserved.</p>
        </footer>
    );
};

export default Footer;