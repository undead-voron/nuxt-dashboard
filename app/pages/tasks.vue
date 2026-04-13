<script setup lang="ts">
import { ref, computed } from 'vue'
import { useApi } from '~/composables/useApi'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})

type Task = {
  id: string
  title: string
  status: 'pending' | 'in_progress' | 'done'
  created_at: string
}

const { request } = useApi()

const tasks = ref<Task[]>([])
const loading = ref(true)
const error = ref('')

const filter = ref<'all' | Task['status']>('all')

// fetch tasks (SSR-safe)
const { data } = await useAsyncData('tasks', () =>
  request('/api/tasks')
)

if (data.value) {
  tasks.value = data.value
}
loading.value = false

// filtering
const filteredTasks = computed(() => {
  if (filter.value === 'all') return tasks.value
  return tasks.value.filter(t => t.status === filter.value)
})

// create task
const newTask = ref('')
const creating = ref(false)

const createTask = async () => {
  if (!newTask.value.trim()) return

  try {
    creating.value = true

    const task = await request('/api/tasks', {
      method: 'POST',
      body: {
        title: newTask.value,
      },
    })

    tasks.value.unshift(task)
    newTask.value = ''
  } catch (err: any) {
    error.value = err?.data?.message || 'Failed to create task'
  } finally {
    creating.value = false
  }
}

// update status
const updateStatus = async (task: Task, status: Task['status']) => {
  const old = task.status
  task.status = status // optimistic update

  try {
    await request(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      body: { status },
    })
  } catch {
    task.status = old // rollback
  }
}

// delete
const deleteTask = async (task: Task) => {
  const oldTasks = [...tasks.value]
  tasks.value = tasks.value.filter(t => t.id !== task.id)

  try {
    await request(`/api/tasks/${task.id}`, {
      method: 'DELETE',
    })
  } catch {
    tasks.value = oldTasks // rollback
  }
}
</script>

<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Tasks</h1>

      <!-- Filter -->
      <select v-model="filter" class="border px-3 py-2 rounded-lg">
        <option value="all">All</option>
        <option value="pending">Pending</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>
    </div>

    <!-- Create -->
    <div class="flex gap-2">
      <input
        v-model="newTask"
        placeholder="New task..."
        class="flex-1 border px-4 py-2 rounded-lg"
      />

      <button
        @click="createTask"
        :disabled="creating"
        class="bg-black text-white px-4 py-2 rounded-lg"
      >
        Add
      </button>
    </div>

    <!-- Error -->
    <div v-if="error" class="text-red-500 text-sm">
      {{ error }}
    </div>

    <!-- Loading -->
    <div v-if="loading">Loading...</div>

    <!-- Empty -->
    <div v-else-if="filteredTasks.length === 0" class="text-gray-500">
      No tasks yet
    </div>

    <!-- List -->
    <div v-else class="space-y-3">
      <div
        v-for="task in filteredTasks"
        :key="task.id"
        class="flex items-center justify-between p-4 bg-white rounded-xl shadow"
      >
        <!-- Title -->
        <div>
          <div class="font-medium">{{ task.title }}</div>
          <div class="text-xs text-gray-400">{{ task.created_at }}</div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          <select
            v-model="task.status"
            @change="updateStatus(task, $event.target.value)"
            class="border px-2 py-1 rounded"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <button
            @click="deleteTask(task)"
            class="text-red-500 text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>