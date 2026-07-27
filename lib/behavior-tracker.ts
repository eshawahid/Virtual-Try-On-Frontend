import axios from "axios"
import { apiUrl } from "@/lib/api-client"

export type BehaviorActionType = "try_on" | "reverse_search" | "save" | "click" | "chatbot" | "filter"

export interface BehaviorLogPayload {
  action_type: BehaviorActionType
  item_id?: string
  brand_name?: string
  category?: string
  color?: string
  price?: number
}

export async function logBehavior(payload: BehaviorLogPayload): Promise<void> {
  try {
    const token = localStorage.getItem("auth_token")
    if (!token) return

    await axios.post(apiUrl("/api/behavior/log"), payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      if (status === 401 || status === 403) return
      if (error.code === "ECONNABORTED") return
    }
    console.warn("Behavior logging skipped")
  }
}
