import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('App renders a heading', () => {
  expect(renderToString(<App />)).toContain('<h1')
})
