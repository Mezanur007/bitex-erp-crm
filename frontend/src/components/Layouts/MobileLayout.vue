<template>
  <div class="bitex-crm-layout flex h-screen w-screen">
    <MobileSidebar v-if="!isEmbeddedMode" />
    <AppSidebar v-else />
    <div class="flex h-full flex-1 flex-col overflow-auto bg-surface-white">
      <MobileAppHeader v-if="!isEmbeddedMode" />
      <!-- Keep the Teleport target and page actions without the duplicate CRM drawer. -->
      <AppHeader v-else />
      <slot />
    </div>
    <GlobalModals />
  </div>
</template>
<script setup>
import MobileSidebar from '@/components/Mobile/MobileSidebar.vue'
import MobileAppHeader from '@/components/Mobile/MobileAppHeader.vue'
import AppHeader from '@/components/Layouts/AppHeader.vue'
import AppSidebar from '@/components/Layouts/AppSidebar.vue'
import GlobalModals from '@/components/Modals/GlobalModals.vue'
import { isEmbeddedMode } from '@/composables/embedded'
</script>
