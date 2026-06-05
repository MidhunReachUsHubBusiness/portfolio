import React from "react";
import Lenis from "lenis";
import { useEffect } from "react";

const Theme = () => {

    // smooth scroll
    useEffect(() => {

        const lenis = new Lenis({
            duration: 1.2,
            smoothWheel: true,
            anchors: {
                offset: -100
            }
        })

        const raf = (time) => {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }

        requestAnimationFrame(raf)

        return () => {
            lenis.destroy()
        }
    }, [])

    return (
        <div>
            <img src="/gradient.png" alt="gradient img"
                className='absolute right-0 top-0 opacity-60 -z-10'
            />

            {/* Blure effect */}
            <div className='absolute h-0 w-[40rem] top-[20%] right-[-5%] shadow-[0_0_900px_20px_#e99bc3] -rotate-[30deg] -z-10' />
        </div>
    )
}

export default React.memo(Theme)