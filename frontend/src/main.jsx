import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Route, Routes } from 'react-router'
import App from './App.jsx'
import User from './components/User.jsx'
import Tasks from './components/Tasks.jsx'
import AppLayout from './layout/AppLayout.jsx'
import PublicLayout from './layout/PublicLayout.jsx'
import LoginPage from './pages/loginpage.jsx'
import RegisterPage from './pages/register.jsx'
import TaskDetails from './pages/TaskDetails.jsx'
import UserDetails from './pages/UserDetails.jsx'
import ProtectedRouter from './components/ProtectedRouter.jsx'



createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRouter />}>
      <Route element={<AppLayout />}>
        <Route path="/" element={<App />} />
        <Route path="user" element={<User />} />
        <Route path="user/:id" element={<UserDetails />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="tasks/:id" element={<TaskDetails />} />
      </Route>
      </Route>
      
    </Routes>
  </BrowserRouter>
)