import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"

const CustomCursor = () => {

    // refs for cursor's
    const cursorRef = useRef(null)
    const cursorBorderRef = useRef(null)

    useGSAP(() => {

        // Get the cursor Dom element
        const cursor = cursorRef.current
        const cursorBorder = cursorBorderRef.current

        // initialise posotion off-screen
        gsap.set([cursor, cursorBorder], {
            xPercent: -50,
            yPercent: -50
        })

        // variable for cursor position with defferent speed
        const xTo = gsap.quickTo(cursor, "x", {
            duration: 0.2, ease: "power3.out"
        })
        const yTo = gsap.quickTo(cursor, "y", {
            duration: 0.2, ease: "power3.out"
        })
        const xBorder = gsap.quickTo(cursorBorder, "x", {
            duration: 0.5, ease: "power.out"
        })
        const yBorder = gsap.quickTo(cursorBorder, "y", {
            duration: 0.5, ease: "power3.out"
        })

        // mouse move lisener
        const handleMoveMove = (e) => {
            xTo(e.clientX)
            yTo(e.clientY)
            xBorder(e.clientX)
            yBorder(e.clientY)
        }

        // mouse down lisener
        const handleMouseDown = () => {
            gsap.to([cursor, cursorBorder], {
                scale: 0.8,
                duration: 0.2
            })
        }

        // mouse up lisener
        const handleMouseUp = () => {
            gsap.to([cursor, cursorBorder], {
                scale: 1,
                duration: 0.2
            })
        }

        // Add Event listeners
        window.addEventListener("mousemove", handleMoveMove)
        window.addEventListener("mousedown", handleMouseDown)
        window.addEventListener("mouseup", handleMouseUp)

        // cleanup
        return () => {
            window.removeEventListener("mousemove", handleMoveMove)
            window.removeEventListener("mousedown", handleMouseDown)
            window.removeEventListener("mouseup", handleMouseUp)
        }

    });

    return (
        <>

            {/* Main Cursor dot */}
            <div
                ref={cursorRef}
                className="hidden md:block fixed top-0 left-0 w-[20px] h-[20px] bg-yellow-300 rounded-full pointer-events-none z-[999] mix-blend-difference"
            />

            <div
                ref={cursorBorderRef}
                className="hidden md:block fixed top-0 left-0 w-[40px] h-[40px] border border-yellow-300 rounded-full z-[999] pointer-events-none mix-blend-difference opacity-50"
            />
        </>
    )
}

export default CustomCursor