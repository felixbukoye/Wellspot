import { StrictMode, Component, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Wellspot crashed:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            background: '#EEF0F6',
            fontFamily: 'Inter, system-ui, sans-serif',
            padding: 24,
          }}
        >
          <div style={{ background: '#FFFFFF', borderRadius: 28, padding: 32, maxWidth: 420, textAlign: 'center' }}>
            <p style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600, color: '#14121F', margin: 0 }}>Something went wrong.</p>
            <p style={{ fontSize: 15, lineHeight: '24px', color: '#55526B', marginTop: 8 }}>Reload the page to try again.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                marginTop: 24,
                height: 48,
                padding: '0 24px',
                borderRadius: 9999,
                border: 'none',
                background: '#5B48E0',
                color: '#FFFFFF',
                fontSize: 15,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
