import { ref } from 'vue'

export const activeSublinkMenuId = ref(null)

let sequence = 0
export function nextSublinkMenuId() {
  return `sublink-menu-${++sequence}`
}
