import { useState } from 'react'
import './App.css'
import LandingPage from "./pages/LandingPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProfilePage from "./pages/ProfilePage.jsx"
import {HashRouter, Routes, Route} from 'react-router-dom';
import {AuthProvider} from "./contexts/AuthContext.jsx";
import LetterPage from "./pages/LetterPage.jsx";

function App() {
  return (
      <HashRouter>
          <AuthProvider>
              <Routes>
                  <Route path='/' element={<LandingPage/>}/>
                  <Route path='/dashboard' element={<Dashboard/>}/>
                  <Route path='/perfil' element={<ProfilePage/>}/>
                  <Route path='/carta/:id' element={<LetterPage/>}/>
              </Routes>
          </AuthProvider>
      </HashRouter>
  )
}

export default App
