<template>
  <div class="mb-7 mt-4 flex flex-col items-center justify-center gap-1">
    <component :is="logo" class="mb-4 size-10 shrink-0 rounded" />
    <div class="text-base font-medium">
      {{ __('Welcome to {0}', [title]) }}
    </div>
    <div class="text-p-base font-normal">
      {{ __('{0}/{1} steps completed', [stepsCompleted, totalSteps]) }}
    </div>
  </div>
  <div class="flex flex-col gap-2.5 overflow-hidden">
    <div class="flex items-center justify-between py-0.5">
      <Badge
        :label="__('{0}% completed', [completedPercentage])"
        :theme="completedPercentage == 100 ? 'green' : 'orange'"
        size="lg"
      />
      <div class="flex">
        <Button
          v-if="completedPercentage != 0"
          variant="ghost"
          :label="__('Reset all')"
          @click="() => resetAll(afterResetAll)"
        />
        <Button
          v-if="completedPercentage != 100"
          variant="ghost"
          :label="__('Skip all')"
          @click="() => skipAll(afterSkipAll)"
        />
      </div>
    </div>
    <div class="flex flex-col gap-1.5 overflow-y-auto">
      <div
        v-for="step in steps"
        :key="step.title"
        class="group flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1.5 hover:bg-surface-gray-1"
        @click.stop="
          () => !step.completed && !isDependent(step) && step.onClick()
        "
      >
        <component
          :is="isDependent(step) ? Tooltip : 'div'"
          :text="dependsOnTooltip(step)"
        >
          <div
            class="flex items-center gap-2"
            :class="[
              step.completed
                ? 'text-ink-gray-5'
                : isDependent(step)
                  ? 'text-ink-gray-4'
                  : 'text-ink-gray-8',
            ]"
          >
            <component :is="step.icon" class="h-4" />
            <div class="text-base" :class="{ 'line-through': step.completed }">
              {{ step.title }}
            </div>
          </div>
        </component>
        <Button
          v-if="!step.completed && !isDependent(step)"
          :label="__('Skip')"
          class="hidden !h-4 text-xs !text-ink-gray-6 group-hover:flex"
          @click="() => skip(step.name, afterSkip)"
        />
        <Button
          v-else-if="!isDependent(step)"
          :label="__('Reset')"
          class="hidden !h-4 text-xs !text-ink-gray-6 group-hover:flex"
          @click.stop="() => reset(step.name, afterReset)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useOnboarding } from 'frappe-ui/frappe'
import { Badge, Button, Tooltip } from 'frappe-ui'

const __ = (...args) => window.__?.(...args) ?? args[0]

const props = defineProps({
  appName: { type: String, default: 'frappecrm' },
  title: { type: String, default: 'Frappe CRM' },
  logo: { type: Object, required: true },
  afterSkip: { type: Function, default: () => {} },
  afterSkipAll: { type: Function, default: () => {} },
  afterReset: { type: Function, default: () => {} },
  afterResetAll: { type: Function, default: () => {} },
})

function isDependent(step) {
  if (step.dependsOn && !step.completed) {
    const dependsOnStep = steps.find((s) => s.name === step.dependsOn)
    return Boolean(dependsOnStep && !dependsOnStep.completed)
  }
  return false
}

function dependsOnTooltip(step) {
  if (step.dependsOn && !step.completed) {
    const dependsOnStep = steps.find((s) => s.name === step.dependsOn)
    if (dependsOnStep && !dependsOnStep.completed) {
      return __('You need to complete "{0}" first.', [dependsOnStep.title])
    }
  }
  return ''
}

const {
  steps,
  stepsCompleted,
  totalSteps,
  completedPercentage,
  skip,
  skipAll,
  reset,
  resetAll,
} = useOnboarding(props.appName)
</script>
