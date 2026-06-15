import { useRef } from "react"
import gsap from "gsap"
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const About = () => {

    const sectionRef = useRef(null)
    const titleRef = useRef(null)

    useGSAP(() => {
        gsap.registerPlugin(ScrollTrigger)

        // title animate
        gsap.fromTo(titleRef.current, {
            y: 200, opacity: 0
        },
            {
                y: -200, opacity: 1, duration: 0.8, scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 40%",
                    toggleActions: "play none none reverse"
                }
            })
    }, [])

    return (
        <section
            ref={sectionRef}
            id="about"
            className='h-screen relative overflow-auto bg-linear-to-b from-black to-[#9a74cf50]'
        >

            <div className='flex flex-col justify-center items-center h-full px-4 mx-auto'>
                <h1 ref={titleRef}
                    className='text-4xl md:text-6xl font-bold sm:mb-16 text-center opacity-0'>About Me</h1>
            </div>

        </section>
    )
}

export default About