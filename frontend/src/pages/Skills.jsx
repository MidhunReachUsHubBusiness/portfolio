import { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { skillsData } from '../config/Datas';

const Skills = () => {
    const containerRef = useRef(null);
    const headingref = useRef(null);
    const headingLineRef = useRef(null);

    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 750); // wait for CSS transition to complete
        return () => clearTimeout(timeoutId);
    }, [isExpanded]);

    useGSAP(() => {
        const media = gsap.matchMedia();

        gsap.fromTo(".vertical-line",
            {
                scaleY: 0,
                transformOrigin: "top center",
                y: 300,
                opacity: 0
            },
            {
                y: 0,
                scaleY: 1,
                opacity: 1,
                duration: 0.8,
                ease: "power3.inOut",
                scrollTrigger: {
                    trigger: headingLineRef.current,
                    start: "top 90%",
                    end: "top 50%",
                    toggleActions: "play none none reverse",
                }
            }
        );

        media.add({
            isDesktop: "(min-width: 1024px)",
            isMobile: "(max-width: 1023px)"
        }, (context) => {
            let { isDesktop, isMobile } = context.conditions;

            if (isDesktop) {
                const timeLine = gsap.timeline({
                    scrollTrigger: {
                        trigger: headingref.current,
                        start: "top 90%",
                        end: "top 50%",
                        toggleActions: "play none none reverse",
                    }
                });

                timeLine.from(headingref.current, {
                    y: 200,
                    opacity: 0,
                    duration: 0.5,
                })
                    .to(headingLineRef.current, {
                        width: "100%",
                        duration: 1,
                        opacity: 1,
                        ease: "power3.out",
                    });

                const items = gsap.utils.toArray('.skill-item');
                items.forEach((item, index) => {
                    const isLeft = index % 2 === 0;
                    const xOffset = isLeft ? -80 : 80;

                    gsap.fromTo(item,
                        { opacity: 0, x: xOffset, scale: 0.5 },
                        {
                            opacity: 1,
                            x: 0,
                            scale: 1,
                            duration: 1,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: item,
                                start: "top 85%",
                                end: "top 50%",
                                toggleActions: "play none none reverse",
                            }
                        }
                    );
                });
            }

            if (isMobile) {
                const timeLine = gsap.timeline({
                    scrollTrigger: {
                        trigger: headingref.current,
                        start: "top 85%",
                        end: "top 50%",
                        toggleActions: "play none none reverse",
                    }
                });

                timeLine.fromTo(headingref.current,
                    { y: 100, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5 }
                )
                    .to(headingLineRef.current, {
                        width: "100%",
                        duration: 1,
                        opacity: 1,
                        ease: "power3.out",
                    });

                const items = gsap.utils.toArray('.skill-item');
                items.forEach((item) => {
                    gsap.fromTo(item,
                        { opacity: 0, y: 50, scale: 0.5 },
                        {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            duration: 0.8,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: item,
                                start: "top 85%",
                                end: "top 50%",
                                toggleActions: "play none none reverse",
                            }
                        }
                    );
                });
            }
        });

    }, { scope: containerRef });

    return (
        <div
            ref={containerRef}
            id='skills'
            className="bg-slate-950 min-h-screen py-15 px-15 overflow-hidden">

            <div className='flex flex-col items-center justify-center mb-10'>
                <h1
                    ref={headingref}
                    className='text-4xl md:text-6xl lg:text-7xl'>
                    My Skills
                </h1>
                <div ref={headingLineRef} className='mx-auto mt-5 h-1 w-0 opacity-0 bg-amber-50' />
            </div>

            {/* --- NEW WRAPPER FOR VIEW MORE/LESS --- */}
            <div className={`relative transition-all duration-700 ease-in-out ${!isExpanded ? 'max-h-[80vh] overflow-hidden' : ''}`}>

                <div className="relative max-w-4xl mx-auto pb-8">

                    {/* 1. The Central Vertical Line with Gradient Accent */}
                    <div className="vertical-line absolute top-0 bottom-0 left-[20px] md:left-1/2 w-[2px] bg-slate-800 md:-translate-x-1/2 z-0">
                        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500 via-purple-500 to-cyan-500 opacity-50" />
                    </div>

                    {skillsData.map((skill, index) => {
                        const isLeft = index % 2 === 0;

                        return (
                            <div
                                key={skill.id}
                                className={`skill-item relative w-full md:w-1/2 py-8 pl-12 md:px-12 z-10 
                                    ${isLeft ? 'md:left-0 md:text-right' : 'md:left-1/2 text-left'}`
                                }
                            >
                                {/* 2. Connection Dot on the line */}
                                <div className="absolute top-1/2 left-[20px] md:left-auto md:right-0 
                                    md:translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-slate-950 border-2 border-indigo-400 
                                    rounded-full z-20 hidden md:block">
                                    <div className="w-full h-full rounded-full bg-indigo-500 animate-ping opacity-20" />
                                </div>

                                {/* 3. Skill Card - Glassmorphism style */}
                                <div className="bg-slate-900/50 backdrop-blur-sm p-6 rounded-xl relative shadow-2xl 
                                    shadow-indigo-500/5 border border-slate-200 group hover:border-indigo-500/50 
                                    transition-colors duration-300">
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                                        {skill.name}
                                    </h3>
                                    <p className="text-slate-400 text-sm leading-relaxed">
                                        {skill.description}
                                    </p>

                                    {/* 4. Dark Theme Triangle Arrow */}
                                    <div
                                        className={`absolute top-1/2 -translate-y-1/2 w-0 h-0 border-y-[10px] border-y-transparent
                                            ${isLeft
                                                ? '-left-[10px] border-r-[10px] border-r-slate-800 md:left-auto md:-right-[10px] md:border-r-0 md:border-l-[10px] md:border-l-slate-800'
                                                : '-left-[10px] border-r-[10px] border-r-slate-800'
                                            }`
                                        }
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* --- GRADIENT OVERLAY (Fades to background color) --- */}
                {!isExpanded && (
                    <div className="absolute bottom-0 left-0 w-full h-40 
                        bg-linear-to-t from-slate-950 via-slate-950/80 to-transparent pointer-events-none z-30" />
                )}
            </div>

            {/* --- VIEW MORE / LESS BUTTON --- */}
            <div className="mt-8 flex justify-center relative z-40 pb-10">
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-full
                         shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.6)] transition-all 
                            duration-300 flex items-center gap-2"
                >
                    {isExpanded ? (
                        <>
                            <span>View Less</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                        </>
                    ) : (
                        <>
                            <span>View More</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </>
                    )}
                </button>
            </div>

        </div>
    );
};

export default Skills;