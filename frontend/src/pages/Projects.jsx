import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { SplitText } from "gsap/all";
import { useRef } from "react";
import { projects } from "../config/Datas";

const Projects = () => {
    const sectionRef = useRef(null);
    const headingLineRef = useRef(null);
    const projectRef = useRef(null);
    const scrollRef = useRef(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();

        mm.add({
            isDesktop: "(min-width: 1024px)",
            isMobile: "(max-width: 1023px)"
        }, (context) => {
            let { isDesktop, isMobile } = context.conditions;

            if (isDesktop) {
                const timeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: isDesktop ? "top 70%" : "top 90%",
                        end: "top 50%",
                        toggleActions: "play none none reverse",
                    }
                });

                timeline.from("#heading", {
                    y: isDesktop ? 200 : 150,
                    opacity: 0,
                    duration: 0.5,
                })
                    .to(headingLineRef.current, {
                        width: "100%",
                        duration: 0.5,
                        opacity: 1,
                        ease: "power3.out",
                    });
            }

            if (isDesktop) {
                const mainTrack = gsap.to(scrollRef.current, {
                    x: () => -(scrollRef.current.scrollWidth - window.innerWidth),
                    ease: "none",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top top",
                        end: () => `+=${scrollRef.current.scrollWidth * 0.6}`,
                        pin: true,
                        anticipatePin: 1,
                        scrub: 0.6,
                        invalidateOnRefresh: true
                    }
                });

                const boxes = gsap.utils.toArray(".project-slide");

                boxes.forEach((box) => {
                    const randomRotation = gsap.utils.random(-20, 30);
                    const randomY = gsap.utils.random(-100, 50);
                    const randomXoffSet = gsap.utils.random(-50, 50);

                    const img = box.querySelector("img");
                    if (img) {
                        gsap.to(img, {
                            rotation: randomRotation,
                            y: randomY,
                            x: randomXoffSet,
                            ease: "power1.inOut",
                            scrollTrigger: {
                                trigger: box,
                                containerAnimation: mainTrack,
                                start: "left right",
                                end: "right left",
                                scrub: 1
                            }
                        });
                    }

                    const heading = box.querySelector(".splitText h1");
                    if (heading) {
                        const splitText = new SplitText(heading, { type: "chars" });

                        gsap.fromTo(splitText.chars,
                            { y: -100, opacity: 0 },
                            {
                                y: 150,
                                opacity: 1,
                                stagger: 0.05,
                                ease: "power1.inOut",
                                scrollTrigger: {
                                    trigger: box,
                                    containerAnimation: mainTrack,
                                    start: "left 60%",
                                    end: "left 45%",
                                    scrub: 1
                                }
                            }
                        );
                    }
                });
            }

            if (isMobile) {
                const mobileTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 85%",
                        toggleActions: "play none none reverse",
                    }
                });

                mobileTimeline.fromTo("#heading",
                    { y: 100, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5 }
                )
                    .to(headingLineRef.current, {
                        width: "100%",
                        duration: 0.5,
                        opacity: 1,
                        ease: "power3.out",
                    });

                const boxes = gsap.utils.toArray(".project-slide");

                boxes.forEach((box) => {
                    gsap.fromTo(box,
                        { y: 80, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: 0.6,
                            ease: "power2.out",
                            scrollTrigger: {
                                trigger: box,
                                start: "top 85%",
                                toggleActions: "play none none reverse",
                            }
                        }
                    );
                });
            }

        });

    }, { scope: sectionRef });

    return (
        <section
            id="projects"
            ref={sectionRef}
            className="min-h-screen min-w-screen p-5 py-10">

            <div className="text-center px-10">
                <h1
                    id="heading"
                    className="md:text-8xl text-5xl">
                    Projects
                </h1>
                <div
                    ref={headingLineRef}
                    id="headingLine"
                    className="w-0 h-1 bg-amber-50 mt-3 opacity-0 mx-auto" />
            </div>

            {/* Project slider */}
            <div ref={projectRef} className="mt-8 lg:mt-18 lg:block flex justify-center sm:mr-10 max-w-dvh min-h-[70vh]">
                <div
                    ref={scrollRef}
                    className="slider flex flex-col lg:flex-row gap-5 lg:pl-[60vw]">
                    {projects.map((item) => (
                        <div
                            key={item.name}
                            className="project-slide w-dvw shrink-0 flex justify-center"
                        >
                            <div className="flex gap-5 flex-col lg:flex-row items-center justify-between w-2xl
                                 md:w-4xl lg:w-7xl">

                                <div className="w-full h-full text-center overflow-hidden splitText">
                                    <h1 className="font-bold text-2xl md:text-5xl lg:text-6xl">
                                        {item.name}
                                    </h1>
                                </div>

                                <a
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0"
                                >
                                    <img
                                        src={item.img}
                                        alt={item.name}
                                        className="object-cover w-[70vw] lg:w-[40vw] rounded-2xl"
                                    />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </section>
    );
}

export default Projects;