import AppRoutes from './Routes/AppRoutes.jsx'
import Header from './components/common/Header.jsx'
import { useLocation } from 'react-router-dom'

function App() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <>
     <div>
     {!isLoginPage && <Header />}
     <AppRoutes/>
     </div>
    </>
  )
}

export default App
