import { NextResponse } from "next/server"

const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000"

function backendBaseUrl(): string {
  const raw = (process.env.BACKEND_API_BASE_URL || process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL || DEFAULT_BACKEND_URL).trim()
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`

  try {
    const parsed = new URL(withProtocol)
    if (parsed.hostname === "0.0.0.0") {
      parsed.hostname = "127.0.0.1"
    }
    return parsed.toString().replace(/\/$/, "")
  } catch {
    return DEFAULT_BACKEND_URL
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await context.params
    const targetUrl = `${backendBaseUrl()}/api/video-tryon/status/${encodeURIComponent(jobId)}`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000)

    const backendResponse = await fetch(targetUrl, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    const contentType = backendResponse.headers.get("content-type") || "application/json"
    const bodyText = await backendResponse.text()

    return new Response(bodyText, {
      status: backendResponse.status,
      headers: {
        "content-type": contentType,
      },
    })
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "Video status request timed out"
        : error instanceof Error
          ? error.message
          : "Failed to reach backend video status service"

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 502 }
    )
  }
}
