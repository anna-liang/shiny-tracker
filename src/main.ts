import './assets/main.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import '@mdi/font/css/materialdesignicons.css'
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import * as labsComponents from 'vuetify/labs/components'

import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)

const vuetify = createVuetify({
  components: {
    ...components,
    ...labsComponents
  },
  directives,
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  theme: {
    defaultTheme: 'system',
  },
})

app.use(vuetify)

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: 'none',
      cssLayer: {
        name: 'primevue',
        order: 'vuetify, primevue'
      }
    }
  }
})

app.mount('#app')
