<template>
  <Dialog v-model="show" :options="{ size: 'sm' }">
    <template #body>
      <div class="p-4 pt-5">
        <div class="flex justify-center">
          <div class="flex flex-col items-center">
            <CRMLogo class="mb-3 size-12" />
            <h3 class="font-semibold text-xl text-ink-gray-9">BITEX CRM</h3>
            <p class="mt-1 text-sm text-ink-gray-6">{{ __('A product of BI Technology') }}</p>
            <p class="mt-2 text-xs text-ink-gray-5 text-center">
              BITEX CRM {{ window.crm_version || '1.64.0' }} · BITEX Platform
              {{ window.frappe_version || '' }}
            </p>
          </div>
        </div>
        <hr class="border-t my-3 mx-2" />
        <div>
          <a
            v-for="link in links"
            :key="link.label"
            class="flex py-2 px-2 hover:bg-surface-gray-1 rounded cursor-pointer"
            target="_blank"
            :href="link.url"
          >
            <component
              :is="link.icon"
              v-if="link.icon"
              class="size-4 mr-2 text-ink-gray-7"
            />
            <span class="text-base text-ink-gray-8">
              {{ link.label }}
            </span>
          </a>
        </div>
        <hr class="border-t my-3 mx-2" />
        <p class="text-sm text-ink-gray-6 px-2 mt-2">
          © {{ new Date().getFullYear() }} BI Technology and contributors
        </p>
      </div>
    </template>
  </Dialog>
</template>
<script setup>
import CRMLogo from '@/components/Icons/CRMLogo.vue'
import LucideGlobe from '~icons/lucide/globe'
import LucideGitHub from '~icons/lucide/github'
import LucideHeadset from '~icons/lucide/headset'
import LucideBug from '~icons/lucide/bug'
import LucideBookOpen from '~icons/lucide/book-open'

let show = defineModel({ type: Boolean })

let links = [
  {
    label: __('Website'),
    url: 'https://b-it.co/en',
    icon: LucideGlobe,
  },
  {
    label: __('GitHub Repository'),
    url: 'https://github.com/Mezanur007/bitex-erp-crm',
    icon: LucideGitHub,
  },
  {
    label: __('BITEX Support'),
    url: 'https://b-it.co/en/contact',
    icon: LucideBookOpen,
  },
  {
    label: __('Report an Issue'),
    url: 'https://github.com/Mezanur007/bitex-erp-crm/issues',
    icon: LucideBug,
  },
  {
    label: __('Contact Support'),
    url: 'https://b-it.co/en/contact',
    icon: LucideHeadset,
  },
]
</script>
