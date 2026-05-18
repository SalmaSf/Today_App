// src/lib/breakdown.js
// Calls the Anthropic API to break a project into small, concrete tasks.
// You need to set VITE_ANTHROPIC_API_KEY in your .env.local file.

export async function breakdownProject(projectName) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

  if (!apiKey) {
    console.error('Missing VITE_ANTHROPIC_API_KEY in .env.local')
    return fallbackBreakdown(projectName)
  }

  const prompt = `Break down this project into 5-8 small, concrete, actionable tasks that can each be done in one sitting (30-90 mins max). 

Project: "${projectName}"

Rules:
- Each task must start with a verb (Write, Research, Set up, Draft, Review, etc.)
- Each task must be specific enough that you know exactly when it's done
- No vague tasks like "work on X" or "think about Y"
- Order them logically from first to last step

Respond with ONLY a JSON array of strings, no explanation, no markdown, no backticks. Example:
["Task one", "Task two", "Task three"]`

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await res.json()
    const text = data.content?.[0]?.text?.trim()
    if (!text) throw new Error('Empty response')

    const tasks = JSON.parse(text)
    if (!Array.isArray(tasks)) throw new Error('Not an array')

    return tasks.map((t, i) => ({
      id: `${Date.now()}-${i}`,
      text: t,
      addedToday: false,
    }))
  } catch (err) {
    console.error('AI breakdown failed:', err)
    return fallbackBreakdown(projectName)
  }
}

// Fallback if API key not set or call fails
function fallbackBreakdown(name) {
  return [
    { id: `${Date.now()}-0`, text: `Define the goal and scope of "${name}"`, addedToday: false },
    { id: `${Date.now()}-1`, text: `Research what you need to get started`, addedToday: false },
    { id: `${Date.now()}-2`, text: `Write a rough first draft or outline`, addedToday: false },
    { id: `${Date.now()}-3`, text: `Review and identify what's missing`, addedToday: false },
    { id: `${Date.now()}-4`, text: `Complete the first concrete deliverable`, addedToday: false },
  ]
}
