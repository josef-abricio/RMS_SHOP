import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './Pags/home.jsx'
import Roupas from './Pags/Roupas.jsx'
import Pedidos from './Pags/Pedidos.jsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home/>
  },
  {
    path: "/roupas",
    element: <Roupas/>
  },
  {
    path: "/pedidos",
    element: <Pedidos/>
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}></RouterProvider>
  </StrictMode>,
)
