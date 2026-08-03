<template>
  <button
    class="flex h-[38px] cursor-pointer items-center rounded text-ink-gray-8 duration-300 ease-in-out focus:outline-none focus:transition-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-outline-gray-3"
    :class="
      isActive ? 'bg-surface-selected shadow-sm' : 'hover:bg-surface-gray-2'
    "
    @click="handleClick"
  >
    <div
      class="flex w-full items-center justify-between duration-300 ease-in-out"
      :class="
        isCollapsed ? 'ml-[3px] p-1 rtl:ml-0 rtl:mr-[3px]' : 'px-2 py-[7px]'
      "
    >
      <div class="flex items-center truncate">
        <Tooltip
          :text="label"
          :placement="isRTL ? 'left' : 'right'"
          :disabled="!isCollapsed"
        >
          <slot name="icon">
            <span
              class="inline-flex size-6 shrink-0 items-center justify-center text-ink-gray-8 [&_svg]:!h-6 [&_svg]:!w-6"
            >
              <Icon :icon="icon" class="text-ink-gray-8" />
            </span>
          </slot>
        </Tooltip>
        <Tooltip
          :text="label"
          :placement="isRTL ? 'left' : 'right'"
          :disabled="isCollapsed"
          :hoverDelay="1.5"
        >
          <span
            class="flex-1 flex-shrink-0 truncate text-sm duration-300 ease-in-out"
            :class="
              isCollapsed
                ? 'ml-0 w-0 overflow-hidden opacity-0'
                : 'ml-2 w-auto opacity-100 rtl:ml-0 rtl:mr-2'
            "
          >
            {{ label }}
          </span>
        </Tooltip>
      </div>
      <slot name="right" />
    </div>
  </button>
</template>

<script setup>
import Icon from '@/components/Icon.vue'
import { Tooltip } from 'frappe-ui'
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { isMobileView, mobileSidebarOpened } from '@/composables/settings'

const router = useRouter()
const route = useRoute()

const props = defineProps({
  icon: { type: [Object, String, Function], default: null },
  label: { type: String, default: '' },
  to: { type: [Object, String], default: null },
  isCollapsed: { type: Boolean, default: false },
})

const isRTL = computed(() => document.documentElement.dir === 'rtl')

function handleClick() {
  if (!props.to) return
  if (typeof props.to === 'object') {
    router.push(props.to)
  } else {
    router.push({ name: props.to })
  }
  if (isMobileView.value) {
    mobileSidebarOpened.value = false
  }
}

let isActive = computed(() => {
  if (route.query.view) {
    return route.query.view == props.to?.query?.view
  }
  return route.name === props.to
})
</script>
