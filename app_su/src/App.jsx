import useView from '@/hooks/useView'
import Connexion from '@/views/Connexion'
import Test from '@/views/Test'
import './App.css'
import Dashboard from './views/Dashboard'

function App() {

  const { activeView } = useView()

  console.log(activeView)

  return (
    <>
        { activeView === 'connexion' && <Connexion />}
        { activeView === 'dashboard' && <Dashboard />}
        { activeView === 'test' && <Test />}
    </>


  )
}

export default App
