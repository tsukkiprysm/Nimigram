import { useState } from 'react'
import './App.css'
import LandingPage from "./pages/LandingPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProfilePage from "./pages/ProfilePage.jsx"
import {HashRouter, Routes, Route, Outlet} from 'react-router-dom';
import {AuthProvider} from "./contexts/AuthContext.jsx";
import LetterPage from "./pages/LetterPage.jsx";
import {FriendRequestsProvider} from "./contexts/FriendRequestsContext.jsx";
import { Cloudinary } from '@cloudinary/url-gen';

function App() {
    const cld = new Cloudinary({ cloud: { cloudName: 'eqvhvywn' } });

    return (
      <HashRouter>
          <AuthProvider>
              <Routes>
                  <Route path='/' element={<LandingPage/>}/>
                  <Route element={<FriendRequestsProvider><Outlet/></FriendRequestsProvider>}>
                      <Route path='/dashboard' element={<Dashboard/>}/>
                      <Route path='/perfil/:useruid' element={<ProfilePage/>}/>
                      <Route path='/carta/:id' element={<LetterPage/>}/>
                  </Route>
              </Routes>
          </AuthProvider>
      </HashRouter>
    )
}

export default App
