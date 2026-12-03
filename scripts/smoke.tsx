/* Render smoke test: proves key routes produce real markup without crashing. */
import * as React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

const routes: { path: string; expectRedirect?: boolean }[] = [
  { path: '/' },
  { path: '/signup' },
  { path: '/app', expectRedirect: true },
  { path: '/app/care', expectRedirect: true },
  { path: '/app/emergency', expectRedirect: true },
]

let failed = false

for (const { path, expectRedirect } of routes) {
  try {
    const html = renderToString(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
    console.log(path, 'rendered', html.length, 'chars')
    if (expectRedirect) {
      if (html.length > 300) {
        console.error('FAIL: expected a redirect render for', path)
        failed = true
      }
    } else {
      if (html.length < 500) {
        console.error('FAIL: output suspiciously short for', path)
        failed = true
      }
      if (path === '/' && !html.includes('Not sure what')) {
        console.error('FAIL: landing headline missing')
        failed = true
      }
      if (path === '/signup' && !html.includes('Create your account')) {
        console.error('FAIL: sign up title missing')
        failed = true
      }
    }
  } catch (err) {
    console.error('FAIL: render threw for', path)
    console.error(err)
    failed = true
  }
}

if (failed) process.exit(1)
console.log('SMOKE OK')
