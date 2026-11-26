import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IoMenu, IoCloseSharp, IoCloudDownloadOutline } from "react-icons/io5";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { motion } from 'framer-motion'
import { MainBtn } from '../config/Button';
import { toast } from "react-hot-toast"
import axios from 'axios'
import MyResume from '../assets/Midhun-Resume.pdf'

const Header = () => {

    const backendUrl = import.meta.env.VITE_ENV === 'development' ? import.meta.env.VITE_BACKEND_URL : ""

    const [menuBar, setMenuBar] = useState(false);
    const [formOpen, setFormOpen] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ""
    })
    const [loading, setLoading] = useState(false)

    const menuItems = ["Home", "About", "Projects", "Skills", "Technologies"];

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const nameRef = useRef(null)
    const emailRef = useRef(null)
    const messageRef = useRef(null)

    useEffect(() => {

        if (formOpen && nameRef.current) {

            const timer = setTimeout(() => {
                nameRef.current.focus()
            }, 100)

            return () => clearTimeout(timer)
        }

    }, [formOpen])

    const formSubmitHandler = useCallback(async (e) => {
        e.preventDefault()

        try {
            setLoading(true)

            const { data } = await axios.post(backendUrl + "/api/sendMail", formData)

            if (data.success) {
                toast.success(data.message)
                setFormData({ name: "", email: "", message: "" })
                setFormOpen(false)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error.message);
            const errorMessage = error.response?.data?.message || error.message;
            toast.error(errorMessage)
        }
        finally {
            setLoading(false)
        }

    }, [formData, backendUrl])

    useEffect(() => {

        const exit = (e) => e.key === "Escape" && setFormOpen(false)

        window.addEventListener("keydown", exit)

        return () => window.removeEventListener("keydown", exit)

    }, [])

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
                        className='text-base tracking-wider transition-colors duration-200 text-gray-300 hover:text-white z-50'
                        href={`/#${item.toLowerCase()}`}
                    >
                        <h1 className='text-lg'>{item}</h1>
                    </motion.a>
                ))}
            </nav>

            {/* social icons */}
            <div className='md:flex hidden items-center space-x-4'>
                <SocialIcons icon={<FaGithub size={25} />} delay={1.3} href="https://github.com/MidhunSreekkuttan" />
                <SocialIcons icon={<FaLinkedin size={25} />} delay={1.6} href="http://www.linkedin.com/in/midhun-m-09578a38a" />
                <SocialIcons icon={<IoCloudDownloadOutline size={25} />} delay={1.9} href={MyResume} download="Midhun_Resume.pdf" />

                {/* contact me btn */}
                <motion.button
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        delay: 1.8,
                        duration: 0.7,
                        type: "spring",
                        stiffness: 40,
                        damping: 15
                    }}
                    onClick={() => setFormOpen(true)}
                    className='ml-4 px-4 py-2 rounded-xl bg-linear-to-r from-gray-400 to-gray-100 text-violet-700
                    font-bold hover:scale-105 duration-300 active:scale-95'>
                    Contact Me
                </motion.button>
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
                     duration-300 ease-in-out space-y-5 ${menuBar ? 'translate-x-0' : 'translate-x-full'}`}>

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

                <div className='pt-4 p-5 border-t border-slate-600'>
                    <div className='flex justify-center space-x-5'>

                        <a href={MyResume}
                            download="Midhun_Resume.pdf"
                        >
                            <IoCloudDownloadOutline size={25} />
                        </a>

                        <a
                            target='_blank'
                            href="https://github.com/MidhunSreekkuttan">
                            <FaGithub size={25} />
                        </a>

                        <a
                            target='_blank'
                            href="http://www.linkedin.com/in/midhun-m-09578a38a">
                            <FaLinkedin size={25} />
                        </a>

                    </div>

                    <MainBtn onClick={() => {
                        setMenuBar(false)
                        setFormOpen(true)
                    }}
                        text="Contact Me" className="w-full mt-5" />
                </div>
            </div>

            {/* contact form */}
            {formOpen &&
                <div className='fixed flex justify-center items-center inset-0 bg-black/50 backdrop-blur-md z-50'
                    onClick={() => setFormOpen(false)}
                >

                    <motion.div
                        onClick={e => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.8, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 30 }}
                        transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 30,
                            duration: 0.8
                        }}

                        className='lg:w-xl w-sm bg-white dark:bg-gray-800 md:w-lg h-fit rounded-2xl p-6
                         shadow-2xl'>

                        <div className='flex justify-between items-center mb-4'>
                            <h1 className='text-2xl font-extrabold text-gray-300'>
                                Get In Touch
                            </h1>

                            <button
                                onClick={() => setFormOpen(false)}
                                className=''>
                                <IoCloseSharp size={30} className='text-gray-300 font-extrabold' />
                            </button>
                        </div>
                        <div className='border-b border-slate-700' />

                        {/* contact form */}
                        <form onSubmit={formSubmitHandler}
                            className='space-y-4'>
                            <div className='flex-col justify-center items-center'>

                                <InputField
                                    ref={nameRef}
                                    onKeyDown={e => {
                                        if (e.key === "Enter") {
                                            emailRef.current.focus()
                                        }
                                    }}
                                    onChange={handleChange}
                                    value={formData.name}
                                    name="name"
                                    id="name"
                                    type="text"
                                    label="Name"
                                    placeholder="your Name" />

                                <InputField
                                    ref={emailRef}
                                    onKeyDown={e => {
                                        if (e.key === "Enter") {
                                            e.preventDefault()
                                            if (formData.email.length > 5) {
                                                messageRef.current.focus()
                                            } else {
                                                toast.error("You must enter your email", {
                                                    position: 'top-right'
                                                })
                                            }
                                        }
                                    }}
                                    onChange={handleChange}
                                    value={formData.email}
                                    name="email"
                                    id="email"
                                    type="email"
                                    label="Email"
                                    placeholder="your Email" />

                                <InputField
                                    ref={messageRef}
                                    onChange={handleChange}
                                    value={formData.message}
                                    name="message"
                                    id="Message"
                                    text="textarea"
                                    label="Message"
                                    placeholder='How can i help you?' />

                            </div>

                            <MainBtn
                                type="submit"
                                text={loading ? "Sending..." : "Send Message"}
                                disabled={loading}
                                className="w-full"
                            />

                        </form>
                    </motion.div>
                </div>
            }

        </header>
    );
}

function SocialIcons({ icon, href, delay, download }) {
    return (
        <motion.a
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay, duration: 0.8 }}
            target='_blank' // Opens the link in a new tab
            href={href}
            download={download}
        >
            {icon}
        </motion.a>
    )
}

const InputField = React.forwardRef(({ label, type, placeholder, id, text, ...prop }, ref) => {
    return (
        <div className='mt-4'>
            <label htmlFor="name" className='block text-sm font-medium text-gray-300 mb-1'>
                {label}:
            </label>
            {!text &&
                <input
                    {...prop}
                    ref={ref}
                    type={type}
                    id={id}
                    placeholder={placeholder}
                    className='w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500
                      focus:border-violet-500 bg-gray-700'
                />
            }
            {text === "textarea" &&
                <textarea
                    {...prop}
                    ref={ref}
                    rows="4"
                    id={id}
                    placeholder={placeholder}
                    className='w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500
                      focus:border-violet-500 bg-gray-700 resize-none'
                />
            }
        </div>
    )
})

export default Header;