import { defineConfig } from 'astro/config'

export default defineConfig({
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              // Keep the shared stylesheet ahead of route and component overrides.
              { name: 'base', test: /[/\\]website[/\\]src[/\\]base\.css$/ },
              // Cache the phone parser and metadata separately from Lumen's flags, and keep the flags
              // in one file instead of one per country. No page uses PhoneInput, so neither loads.
              { name: 'phone-numbers', test: /[/\\]libphonenumber-js[/\\]/ },
              { name: 'phone-flags', test: /[/\\]lumen-core[/\\]dist[/\\]phone-flags[/\\]/ }
            ]
          }
        }
      }
    }
  }
})
