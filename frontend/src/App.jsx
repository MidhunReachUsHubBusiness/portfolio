import { useEffect } from 'react'
import Theme from './config/Theme'
import Header from './components/Header'
import HeroComp from './components/HeroComp'
import { Toaster } from 'react-hot-toast'
import CustomCursor from './config/CustomCursor'

const App = () => {

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })

  }, [])

  return (

    <>

      <Theme />

      <Toaster />

      <CustomCursor/>

      <Header />

      <HeroComp />

    </>

  )
}

export default App