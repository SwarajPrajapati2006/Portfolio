import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ReactLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'
import App from './App.jsx'
import { PortfolioProvider } from './portfolio'
import './styles/main.css'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
      <ReactLenis root options={{
        smoothWheel: true,
        lerp: 0.075,
        wheelMultiplier: 0.9,
        smoothKeyboard: true,
        stopInertiaOnNavigate: true,
        allowNestedScroll: true,
        // Leave sideways trackpad swipes and Shift+wheel to the project rows.
        virtualScroll: ({ event, deltaX, deltaY }) =>
          event.type !== 'wheel' || (!event.shiftKey && Math.abs(deltaY) > Math.abs(deltaX)),
      }}>
        <PortfolioProvider><App /></PortfolioProvider>
      </ReactLenis>
        </BrowserRouter>
    </React.StrictMode>,
)
