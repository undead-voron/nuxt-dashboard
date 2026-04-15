export default defineEventHandler(() => {
  return {
    tasksOverTime: [
      { date: 'Mon', value: 3 },
      { date: 'Tue', value: 6 },
      { date: 'Wed', value: 2 },
      { date: 'Thu', value: 8 },
    ],

    taskStatus: [
      { name: 'Completed', value: 12 },
      { name: 'In Progress', value: 5 },
      { name: 'Pending', value: 8 },
    ],

    teamActivity: [
      { name: 'Denis', tasks: 10 },
      { name: 'Alex', tasks: 7 },
      { name: 'John', tasks: 4 },
    ],
  }
})