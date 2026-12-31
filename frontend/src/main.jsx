import { createRoot } from 'react-dom/client'
import './index.css'
import './Styles/dark-theme.css'
import App from './App.jsx'
import './Styles/finitions.css'

const racine = createRoot(document.getElementById('root'))

if (import.meta.env.VITE_DEMO === '1') {
  const [{ installerApiDemo }, { default: BandeauDemo }] = await Promise.all([
    import('./demo/apiDemo.js'),
    import('./demo/BandeauDemo.jsx'),
  ])
  installerApiDemo()
  racine.render(<><App /><BandeauDemo /></>)
} else {
  racine.render(<App />)
}
