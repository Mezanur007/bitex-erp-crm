<template>
  <div class="bitex-crm-layout flex h-screen w-screen">
    <div
      v-if="!isEmbeddedMode"
      class="h-full border-r bg-surface-menu-bar rtl:border-l rtl:border-r-0"
    >
      <AppSidebar />
    </div>
    <AppSidebar v-else />
    <div class="flex-1 flex flex-col h-full overflow-auto bg-surface-white">
      <!--
        LayoutHeader teleports every page action (Create, Refresh, Edit, …)
        into #app-header.  The embedded Desk view still needs that target;
        hiding AppHeader removed the actions while leaving the pages otherwise
        usable.
      -->
      <AppHeader />
      <slot />
    </div>
    <GlobalModals />
  </div>
</template>
<script setup>
import AppSidebar from '@/components/Layouts/AppSidebar.vue'
import AppHeader from '@/components/Layouts/AppHeader.vue'
import GlobalModals from '@/components/Modals/GlobalModals.vue'
import { isEmbeddedMode } from '@/composables/embedded'
</script>
