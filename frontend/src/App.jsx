import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Proveedores from './pages/Proveedores'
import NuevoProveedor from './pages/NuevoProveedor'
import Navbar from './components/Navbar'
import EditarProveedor from './pages/EditarProveedor'
import RutaProtegida from './components/RutasProtegidas'
import NuevaOrden from './pages/NuevaOrden'
import Ordenes from './pages/Ordenes'
import EditarOrden from './pages/EditarOrden'
import Inicio from './pages/Inicio'
//import './App.css'

function App() {
  

  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
            <Routes>
              <Route path="/" element={<Login />} />
              <Route element={<RutaProtegida />}>
                  <Route path='/inicio' element={<Inicio />} />
                  <Route path="/proveedores" element={<Proveedores />} />
                  <Route path="/nuevo-proveedor" element={<NuevoProveedor />} />
                  <Route path="/editar-proveedor/:id" element={<EditarProveedor />} />
                  <Route path='/nueva-orden' element={<NuevaOrden />} />
                  <Route path='/siguiente-numero' element={<NuevaOrden />} />
                  <Route path='/ordenes' element={<Ordenes />} />
                  <Route path='/editar-orden/:id' element={<EditarOrden />} />
              </Route>           
              
        </Routes>
        
        
      </AuthProvider>
    </BrowserRouter>      
  )
}

export default App
