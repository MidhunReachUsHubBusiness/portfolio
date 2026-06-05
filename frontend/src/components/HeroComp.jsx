import { motion } from 'framer-motion'

const HeroComp = () => {
    return (

        <>
            {/* This sits fixed at the top of the screen. Adjust the 'h-40' (height) to make the fade taller or shorter. */}


            <div className='relative min-h-screen h-fit bg-linear-to-b from-violet-900 to-black flex xl:flex-row flex-col-reverse
              items-center justify-between lg:px-24 px-10 overflow-hidden'>

                {/* left side */}
                <div className='z-30 mt-40'>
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
                        className='text-5xl md:text-7xl lg:text-8xl font-bold z-60 mb-6 cursor-default'>

                        Building Fast <br /> Reliable result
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
                        className='text-sm w-[45vw] md:text-xl md:w-[50vw] lg:text-2xl lg:w-2xl text-purple-200 max-w-2xl 
                    text-justify cursor-default'>

                        I am a versatile Full-Stack Developer specializing in building robust, scalable web applications using
                        React.js and Python (Django). With a strong eye for responsive, modern design utilizing Tailwind CSS and
                        deep expertise in architecting and consuming REST APIs, I create seamless end-to-end user experiences.
                        <br /> <br />
                        Complementing my full-stack engineering skills is a rigorous academic foundation from Kerala University, with
                        a focused interest in Machine Learning and clustering algorithms. This unique blend of web development and
                        data science concepts allows me to bring a highly analytical, data-driven perspective to software engineering.
                        Whether designing intuitive front-end interfaces or structuring complex back-end logic, I am passionate about
                        writing clean, efficient code and bridging the gap between modern web technologies and intelligent data
                        solutions.
                    </motion.p>
                </div>
            </div>

        </>

    )
}

export default HeroComp