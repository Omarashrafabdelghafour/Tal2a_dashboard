import { Toaster } from 'react-hot-toast'
import './App.css'
import { AppRouter } from './routes/AppRouter'
function App() {

  return (
    <>
    <Toaster position="top-center" />
    <AppRouter />
    </>
  )
}

export default App
