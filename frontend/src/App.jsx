import { lazy, Suspense, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { Route, Routes, useLocation } from 'react-router-dom'
import Theme from './config/Theme'
import Header from './components/Header'
import CustomCursor from './config/CustomCursor'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

import Projects from './pages/Projects'
import Skills from './pages/Skills'
import ProfileComp from './components/ProfileComp'
import Footer from './components/Footer'
import Languages from './pages/Languages'
const ProjectsDetails = lazy(() => import('./pages/ProjectsDetails'))

// Prevent GSAP from breaking Server-Side Rendering
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

const App = () => {

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })

  }, [])

  const { pathname } = useLocation()

  const noHeaderCom = pathname.startsWith('/projects')

  return (

    <>

      <Theme />

      <Toaster />

      <CustomCursor />

      {!noHeaderCom && <Header />}

      <Routes>

        <Route path='/' element={
          <>
            <ProfileComp />
            <Projects />
            <Skills />
            <Languages />
          </>
        } />

        <Route path='/projects/:details' element={
          <Suspense fallback={<div>Loading...</div>}>
            <ProjectsDetails />
          </Suspense>
        } />

      </Routes>

      {!noHeaderCom && <Footer />}

    </>

  )
}

export default App