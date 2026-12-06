import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './App.css'

// No StrictMode: its double mount breaks drei <Html> (it owns a nested React root)
createRoot(document.getElementById('root')).render(<App />)
