import { useEffect } from 'react'
import Theme from './config/Theme'
import Header from './components/Header'
import HeroComp from './components/HeroComp'
import { Toaster } from 'react-hot-toast'
import CustomCursor from './config/CustomCursor'
import About from './pages/About'
import Projects from './pages/Projects'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Skills from './pages/Skills'

const App = () => {

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })

  }, [])

  gsap.registerPlugin(ScrollTrigger)

  return (

    <>

      <Theme />

      <Toaster />

      <CustomCursor />

      <Header />

      <HeroComp />

      <About />

      <Projects />

      <Skills />

    </>

  )
}

export default App