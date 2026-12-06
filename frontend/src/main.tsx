import "@fontsource-variable/urbanist"
import "@fontsource-variable/plus-jakarta-sans"
import "@fontsource-variable/jetbrains-mono"
import "@/globals.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, RouterProvider } from "react-router"
import App from "@/App"
import Errorpage from "@/pages/errorpage"
const router = createBrowserRouter([
  { path: "/", element: <App />, errorElement: <Errorpage />,
    children: [
      { index: true, lazy: () => import("@/pages/profile") },
      { path: "people", lazy: () => import("@/pages/people") },
      { path: "people/:id", lazy: () => import("@/pages/person") },
      { path: "draft/:id", lazy: () => import("@/pages/draft") },
      { path: "track", lazy: () => import("@/pages/track") },
    ],
  },
])
const root = document.getElementById("root")
if (!root) throw new Error("root element is missing")
createRoot(root).render(<StrictMode> <RouterProvider router={router} /> </StrictMode>)
