import { useRef } from 'react'
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion } from 'framer-motion'
import HeroComp from './HeroComp'
import About from '../pages/About'

const ProfileComp = () => {

    const mainRef = useRef(null);
    const profileRef = useRef(null);

    useGSAP(() => {

        const media = gsap.matchMedia()

        media.add({
            isDesktop: "(min-width: 1024px)",
            isMobile: "(max-width: 1024px)"
        }, (context) => {
            const { isDesktop, isMobile } = context.conditions

            if (isDesktop) {
                gsap.fromTo(profileRef.current,
                    {
                        x: 0
                    },
                    {
                        y: "112vh",
                        x: "20px",
                        ease: "none",
                        scrollTrigger: {
                            trigger: mainRef.current,
                            start: "top top",
                            end: "+=100%",
                            scrub: 1,
                        }
                    });
            }

            // if (isMobile) {
            //     gsap.fromTo(profileRef.current,
            //         {
            //             x: 0
            //         },
            //         {
            //             y: "100vh",
            //             x: "25vw",
            //             ease: "none",
            //             scale: 0.7,
            //             scrollTrigger: {
            //                 trigger: mainRef.current,
            //                 start: "top top",
            //                 end: "+=100%",
            //                 scrub: 1,
            //             }
            //         });
            // }

        })

    }, { scope: mainRef });

    return (
        <div ref={mainRef} className="relative w-full text-white">

            <motion.div
                initial={{ opacity: 0, x: 200 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                    type: "spring",
                    stiffness: "40",
                    damping: 25,
                    delay: 1.5,
                    duration: 1.5
                }}
                ref={profileRef}
                className="absolute top-[30vh] sm:top-[20vh] sm:left-60 md:left-85 lg:left-auto lg:right-50 xl:right-[8vw] 
                    z-10 w-84 h-84 md:h-[55vh] md:w-[38vw] lg:w-[25vw] rounded-full overflow-hidden shadow-2xl"
            >
                <img
                    src="./profile-photo2.png"
                    alt="Midhun M"
                    className="w-full h-full object-cover"
                />
            </motion.div>

            {/* other sessions */}
            <HeroComp />
            <About />
        </div>
    )
}

export default ProfileComp