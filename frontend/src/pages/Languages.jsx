import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { languagesData } from '../config/Datas';

const Languages = () => {
    const containerRef = useRef(null);
    const headingRef = useRef(null);
    const headingLineRef = useRef(null);
    const gridRef = useRef(null);

    useGSAP(() => {
        const timeLine = gsap.timeline({
            scrollTrigger: {
                trigger: containerRef.current,
                start: "top 80%",
                end: "top 50%",
                toggleActions: "play none none reverse",
            }
        });

        timeLine.fromTo(headingRef.current,
            { y: 200, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }
        ).to(headingLineRef.current, {
            width: "100%",
            duration: 0.8,
            opacity: 1,
            ease: "power3.out",
        });

        const cards = gsap.utils.toArray('.language-card');

        gsap.fromTo(cards,
            {
                y: 50,
                opacity: 0,
                scale: 0.5
            },
            {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.8,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: gridRef.current,
                    start: "top 80%",
                    end: "top 50%",
                    toggleActions: "play none none reverse",
                }
            }
        );

    }, { scope: containerRef });

    return (
        <section
            ref={containerRef}
            id="technologies"
            className="bg-black min-h-screen py-20 px-6 sm:px-10 lg:px-24 overflow-hidden flex flex-col justify-center"
        >
            {/* Section Header */}
            <div className="flex flex-col items-center justify-center mb-16">
                <h1
                    ref={headingRef}
                    className="text-4xl md:text-6xl lg:text-7xl font-bold text-white text-center"
                >
                    Technologies
                </h1>
                <div
                    ref={headingLineRef}
                    className="mx-auto mt-5 h-1 w-0 opacity-0 bg-amber-50"
                />
            </div>

            {/* Language Grid */}
            <div
                ref={gridRef}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8 max-w-6xl mx-auto w-full"
            >
                {languagesData.map((lang) => {
                    const Icon = lang.icon;
                    return (
                        <div
                            key={lang.id}
                            className={`language-card group relative flex flex-col items-center justify-center p-8 
                                bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-700 
                                transition-all duration-300 hover:border-indigo-500/50 hover:-translate-y-2 
                                ${lang.shadow} shadow-2xl z-10`}
                        >
                            {/* Glow Effect behind icon */}
                            <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent rounded-2xl 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            <Icon
                                className={`text-6xl md:text-7xl mb-4 transition-transform duration-500 group-hover:scale-110 
                                    ${lang.color}`}
                            />

                            <h3 className="text-xl font-bold text-slate-300 group-hover:text-white transition-colors">
                                {lang.name}
                            </h3>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default Languages;