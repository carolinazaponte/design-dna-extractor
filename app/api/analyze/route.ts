import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { ANALYSIS_SYSTEM_PROMPT } from '@/lib/prompt'
import { AnalysisResult } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { analysis_id, screenshot_urls, title } = await request.json()

    if (!screenshot_urls?.length || screenshot_urls.length > 10) {
      return NextResponse.json(
        { error: 'Provide between 1 and 10 screenshots' },
        { status: 400 }
      )
    }

    // Mark analysis as processing
    await supabase
      .from('analyses')
      .update({ status: 'processing' })
      .eq('id', analysis_id)
      .eq('user_id', user.id)

    // Fetch images and convert to base64
    const imageContents = await Promise.all(
      screenshot_urls.map(async (url: string) => {
        const res = await fetch(url)
        const buffer = await res.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        const contentType = res.headers.get('content-type') || 'image/png'
        return {
          type: 'image' as const,
          source: {
            type: 'base64' as const,
            media_type: contentType as 'image/png' | 'image/jpeg' | 'image/webp',
            data: base64,
          },
        }
      })
    )

    // Call Claude with all images
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: ANALYSIS_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            ...imageContents,
            {
              type: 'text',
              text: `Analyze these ${screenshot_urls.length} screenshots and extract the complete design DNA. Title of this audit: "${title}". Return only valid JSON.`,
            },
          ],
        },
      ],
    })

    const rawText = message.content[0].type === 'text' ? message.content[0].text : ''

    // Parse JSON safely — strip markdown fences if present
    let result: AnalysisResult
    try {
      const clean = rawText.replace(/```json\n?|\n?```/g, '').trim()
      result = JSON.parse(clean)
    } catch {
      await supabase
        .from('analyses')
        .update({ status: 'error' })
        .eq('id', analysis_id)
      return NextResponse.json({ error: 'Failed to parse analysis result' }, { status: 500 })
    }

    // Save result to DB
    const { error: updateError } = await supabase
      .from('analyses')
      .update({
        result,
        status: 'complete',
      })
      .eq('id', analysis_id)
      .eq('user_id', user.id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, analysis_id })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
