import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'

const HeroComp = () => {

    const [text, setText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [loopNum, setLoopNum] = useState(0);

    const ROLES = useMemo(() => (
        [
            "Web Developer",
            "MERN Stack Dev",
            "Django Dev",
            "Full-Stack Dev"
        ]
    ), [])

    useEffect(() => {
        let timer;
        const i = loopNum % ROLES.length;
        const fullText = ROLES[i];

        if (isDeleting) {
            timer = setTimeout(() => {
                setText(fullText.substring(0, text.length - 1));
            }, 50);
        } else {
            timer = setTimeout(() => {
                setText(fullText.substring(0, text.length + 1));
            }, 120);
        }

        if (!isDeleting && text === fullText) {
            timer = setTimeout(() => setIsDeleting(true), 1500);
        } else if (isDeleting && text === "") {
            setIsDeleting(false);
            setLoopNum(loopNum + 1);
        }

        return () => clearTimeout(timer);

    }, [text, isDeleting, loopNum]);

    return (
        <>
            <div className='fixed top-0 left-0 w-full h-20 bg-linear-to-b from-black/50 to-transparent backdrop-blur-sm z-40' />

            <div id='home'
                className='relative min-h-screen h-fit  flex xl:flex-row 
                 flex-col-reverse items-center justify-between lg:px-24 px-10 overflow-hidden'>

                {/* Left Side Content */}
                <div className='z-30 w-full max-w-4xl flex flex-col justify-center'>

                    <motion.h1
                        initial={{ opacity: 0, y: 80 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: "40",
                            damping: 25,
                            delay: 1.5,
                            duration: 1.5
                        }}
                        className='text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold z-60 mb-6 leading-tight'>

                        Hi... I am Midhun M <br /> I am a <br className="block sm:hidden" />

                        <span className='text-blue-500 inline-flex items-center min-w-[220px] sm:min-w-[300px] md:min-w-[350px]'>
                            {text}
                            <motion.span
                                animate={{ opacity: [1, 0, 1] }}
                                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                                className="inline-block w-[3px] sm:w-[4px] h-[1em] bg-blue-500 ml-1 rounded-full"
                            />
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 80 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: "40",
                            damping: 25,
                            delay: 1.7,
                            duration: 1.5
                        }}
                        className='text-base sm:text-lg md:text-xl lg:text-2xl text-slate-300 w-full max-w-3xl text-left md:text-justify mt-4 leading-relaxed'>

                        I am a versatile Full-Stack Developer specializing in building robust, scalable web applications using
                        React.js and Python (Django). With a strong eye for responsive, modern design utilizing Tailwind CSS and
                        deep expertise in architecting and consuming REST APIs, I create seamless end-to-end user experiences.
                    </motion.p>
                </div>

                {/* Right Side (If you plan to add an image/avatar later, it will sit neatly here on XL screens) */}
                {/* <div className="w-full xl:w-1/2 flex justify-center mt-10 xl:mt-0"> 
                       <img src="..." />
                    </div> 
                */}

            </div>
        </>
    )
}

export default HeroComp