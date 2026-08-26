import './index.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createDialog } from './utils/dialogs'
import { initSocket } from './socket'
import router from './router'
import translationPlugin from './translation'
import App from './App.vue'
import { isEmbeddedMode } from './composables/embedded'

import {
  FrappeUI,
  Button,
  Input,
  TextInput,
  FormControl,
  ErrorMessage,
  Dialog,
  Alert,
  Badge,
  setConfig,
  frappeRequest,
  FeatherIcon,
} from 'frappe-ui'

let globalComponents = {
  Button,
  TextInput,
  Input,
  FormControl,
  ErrorMessage,
  Dialog,
  Alert,
  Badge,
  FeatherIcon,
}

function setDocumentDirection() {
  const lang = window.lang || 'en'
  const direction = window.layout_direction || 'ltr'

  document.documentElement.setAttribute('lang', lang)
  document.documentElement.setAttribute('dir', direction)
  document.documentElement.classList.toggle(
    'bitex-crm-embedded',
    isEmbeddedMode,
  )
}

// create a pinia instance
let pinia = createPinia()

let app = createApp(App)

setConfig('resourceFetcher', frappeRequest)
app.use(FrappeUI)
app.use(pinia)
app.use(router)
app.use(translationPlugin)
for (let key in globalComponents) {
  app.component(key, globalComponents[key])
}
// BITEX CRM is deployed as a private application. The optional upstream Pulse
// endpoint is disabled there and returns an HTML 403 response, which the
// telemetry plugin attempts to parse as JSON. The existing useTelemetry calls
// remain safe no-ops when the optional plugin is not installed.

app.config.globalProperties.$dialog = createDialog

let socket
if (import.meta.env.DEV) {
  frappeRequest({ url: '/api/method/crm.www.crm.get_context_for_dev' }).then(
    (values) => {
      for (let key in values) {
        window[key] = values[key]
      }
      setDocumentDirection()
      socket = initSocket()
      app.config.globalProperties.$socket = socket
      app.mount('#app')
    },
  )
} else {
  setDocumentDirection()
  socket = initSocket()
  app.config.globalProperties.$socket = socket
  app.mount('#app')
}

if (import.meta.env.DEV) {
  window.$dialog = createDialog
}
