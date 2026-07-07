import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const About = () => {
    const sectionRef = useRef(null);

    useGSAP(() => {

        gsap.fromTo(".about-title",
            { y: 100, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 70%",
                    toggleActions: "play none none reverse"
                }
            }
        );

        gsap.fromTo(".about-text",
            { x: -150, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.2,
                scrollTrigger: {
                    trigger: ".about-text-container",
                    start: "top 75%",
                    end: "top 50%",
                    toggleActions: "play none none reverse"
                }
            }
        );

    }, { scope: sectionRef });

    return (
        <section
            ref={sectionRef}
            id="about"
            className="min-h-screen relative bg-linear-to-b from-black to-[#9a74cf50] py-20 overflow-hidden"
        >
            <div className="flex flex-col justify-center items-center h-full px-4 mx-auto">

                <h1 className="about-title text-4xl md:text-6xl font-bold sm:mb-16 text-center opacity-0">
                    About Me
                </h1>

                <div className="about-text-container relative flex xl:flex-row flex-col-reverse items-center justify-between lg:px-24 px-10 w-full">

                    {/* Left Side */}
                    <div className="z-30">
                        <h1 className="about-text text-5xl md:text-7xl lg:text-8xl font-bold z-60 mb-6 opacity-0 text-slate-300">
                            Buildin<span className="text-blue-400">g</span> <span className="text-blue-400">Fast</span>
                            <br /> Reliab<span className="text-blue-400">le</span> result
                        </h1>
                        <p className="about-text text-sm w-[45vw] md:text-xl md:w-[50vw] lg:text-2xl lg:w-2xl
                             text-slate-300 max-w-2xl text-justify opacity-0">
                            I am a versatile Full-Stack Developer specializing in building robust, scalable web applications
                            using React.js and Python (Django). With a strong eye for responsive, modern design utilizing
                            Tailwind CSS and deep expertise in architecting and consuming REST APIs, I create seamless
                            end-to-end user experiences.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;