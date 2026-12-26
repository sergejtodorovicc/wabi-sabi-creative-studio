import { FilmProvider } from '@/components/film-dialog'
import Nav from '@/components/nav'
import Hero from '@/components/scenes/hero'
import Lamp from '@/components/scenes/lamp'
import Services from '@/components/scenes/services'
import Playhead from '@/components/scenes/playhead'
import Build from '@/components/scenes/build'
import Shapes from '@/components/scenes/shapes'
import Questions from '@/components/scenes/questions'
import Contact from '@/components/scenes/contact'
import Footer from '@/components/scenes/footer'

export default function Home() {
  return (
    <FilmProvider>
      <Nav />
      <main>
        <Hero />
        <Lamp />
        <Services />
        <Playhead />
        <Build />
        <Shapes />
        <Questions />
        <Contact />
      </main>
      <Footer />
    </FilmProvider>
  )
}
