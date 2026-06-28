import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h('a', { 
        href: '/', 
        style: "font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 1.5rem; display: flex; align-items: center; text-decoration: none; color: #22c55e; margin-right: 1.5rem;" 
      }, [
        h('img', { src: '/rootcamp-logo.svg', alt: 'RootCamp', class: 'rootcamp-logo', style: 'height: 2rem; width: auto; margin-right: 0.75rem;' }),
        'root',
        h('span', { style: 'color: var(--vp-c-text-1); margin: 0 1px;' }, '@'),
        'camp'
      ])
    })
  }
}
