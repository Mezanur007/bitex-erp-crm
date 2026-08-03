<template>
  <SettingsPage
    doctype="ERP CRM Settings"
    :title="__('ERP Settings')"
    :successMessage="__('ERP Settings Updated')"
    class="p-8"
  />
</template>
<script setup>
import SettingsPage from '@/components/Settings/SettingsPage.vue'
</script>
