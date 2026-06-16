import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"
import { useRef } from "react"

const Projects = () => {

    const sectionRef = useRef(null)
    const headingLineRef = useRef(null)

    gsap.registerPlugin(ScrollTrigger)

    useGSAP(() => {

        gsap.from("#heading", {
            y: "200",
            opacity: 0,
            ease: "power3.Out",
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none reverse",
            }
        })

        gsap.to(headingLineRef.current, {
            width: "100%",
            duration: 1,
            opacity: 1,
            delay: 0.3,
            ease: "power3.out",
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        })

    }, [])

    return (
        <section
            id="projects"
            ref={sectionRef}
            className="h-screen p-5 py-10">

            <div className="text-center">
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

        </section>
    )
}

export default Projects