import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'inherit' }}>
          <p>Something went wrong loading this page.</p>
          <button type="button" onClick={() => window.location.assign('/')}>
            Back to home
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
