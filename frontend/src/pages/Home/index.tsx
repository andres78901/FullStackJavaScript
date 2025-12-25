import { useHome } from './useHome'
import HomeView from './HomeView'

function Home() {
  const homeLogic = useHome()

  return <HomeView {...homeLogic} />
}

export default Home
