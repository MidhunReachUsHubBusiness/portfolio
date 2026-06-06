import { useEffect } from 'react'
import Theme from './config/Theme'
import Header from './components/Header'
import HeroComp from './components/HeroComp'
import { Toaster } from 'react-hot-toast'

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

      <Header />

      <HeroComp />

    </>

  )
}

export default App