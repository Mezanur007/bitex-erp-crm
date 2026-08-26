import router from '@/router'
import { activeSettingsPage, showSettings } from '@/composables/settings'
import { visible as notificationsVisible } from '@/stores/notifications'
import {
  minimize,
  showHelpCenter,
  showHelpModal,
} from 'frappe-ui/frappe'
import { onBeforeUnmount, onMounted } from 'vue'

const ALLOWED_ROUTE_ROOTS = new Set([
  'dashboard',
  'leads',
  'deals',
  'contacts',
  'organizations',
  'notes',
  'tasks',
  'call-logs',
  'notifications',
  'data-import',
  'welcome',
])

const CHILD_SOURCE = 'bitex-crm'
const PARENT_SOURCE = 'bitex-erp'

export const isEmbeddedMode =
  window.parent !== window &&
  (new URLSearchParams(window.location.search).get('embedded') === '1' ||
    window.name === 'bitex-crm-embedded')

export function normalizeCRMPath(value) {
  if (typeof value !== 'string' || !value.trim()) return '/dashboard'

  let url
  try {
    const input = value.trim()
    const candidate = input.startsWith('/crm')
      ? input
      : `/crm${input.startsWith('/') ? input : `/${input}`}`
    url = new URL(candidate, window.location.origin)
  } catch {
    return '/dashboard'
  }

  if (
    url.origin !== window.location.origin ||
    (url.pathname !== '/crm' && !url.pathname.startsWith('/crm/'))
  ) {
    return '/dashboard'
  }

  const relativePath = url.pathname.slice(4) || '/'
  const root = relativePath.split('/').filter(Boolean)[0] || 'dashboard'
  if (!ALLOWED_ROUTE_ROOTS.has(root)) return '/dashboard'

  url.searchParams.delete('embedded')
  return `${relativePath}${url.search}${url.hash}`
}

function notifyParent(type, payload = {}) {
  if (!isEmbeddedMode) return
  window.parent.postMessage(
    {
      source: CHILD_SOURCE,
      type,
      ...payload,
    },
    window.location.origin,
  )
}

function openPanel(panel, settingsPage) {
  showSettings.value = false
  notificationsVisible.value = false
  showHelpModal.value = false

  switch (panel) {
    case 'settings':
      if (settingsPage) activeSettingsPage.value = settingsPage
      showSettings.value = true
      break
    case 'notifications':
      notificationsVisible.value = true
      break
    case 'help':
      minimize.value = false
      showHelpCenter.value = true
      showHelpModal.value = true
      break
  }
}

export function setupEmbeddedBridge() {
  if (!isEmbeddedMode) return

  let removeAfterEach

  const handleMessage = async (event) => {
    if (
      event.origin !== window.location.origin ||
      event.source !== window.parent ||
      event.data?.source !== PARENT_SOURCE
    ) {
      return
    }

    if (event.data.type === 'navigate') {
      const path = normalizeCRMPath(event.data.path)
      if (router.currentRoute.value.fullPath !== path) {
        await router.push(path)
      } else {
        notifyParent('navigation-complete', { path })
      }
      return
    }

    if (event.data.type === 'open-panel') {
      openPanel(event.data.panel, event.data.settingsPage)
    }
  }

  onMounted(() => {
    window.addEventListener('message', handleMessage)
    removeAfterEach = router.afterEach((to) => {
      notifyParent('route-changed', {
        path: normalizeCRMPath(to.fullPath),
      })
    })

    notifyParent('ready', {
      path: normalizeCRMPath(router.currentRoute.value.fullPath),
    })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('message', handleMessage)
    removeAfterEach?.()
  })
}
