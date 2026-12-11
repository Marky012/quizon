import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SessionStep } from '@/content/sessions/types'
import { SessionStepView } from './SessionStepView'

vi.mock('@/lib/audio', () => ({ play: vi.fn(), buzz: vi.fn() }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
})

function render(step: SessionStep, extra: Partial<Parameters<typeof SessionStepView>[0]> = {}) {
  const onStepResult = vi.fn()
  const onAdvance = vi.fn()
  act(() => {
    root.render(
      <SessionStepView
        step={step}
        stepNumber={2}
        totalSteps={5}
        onStepResult={onStepResult}
        onAdvance={onAdvance}
        isLastStep={false}
        {...extra}
      />,
    )
  })
  return { onStepResult, onAdvance }
}

const briefing: SessionStep = {
  id: 'b1',
  kind: 'briefing',
  title: 'Welcome, Reporter',
  body: 'Today we visit the barangay hall.',
  cardoPrompt: 'Let us read together!',
  reviewCards: [
    { title: 'Text Type', body: 'What kind of text it is.', clues: 'Look for steps or a story.' },
    { title: 'Purpose', body: 'Why the author wrote it.' },
  ],
  ctaLabel: 'Start the mission',
}

const guidedChoice: SessionStep = {
  id: 's1',
  kind: 'single-choice',
  title: 'Find the purpose',
  passageTitle: 'Clean-Up Day',
  passage: 'Everyone joined the clean-up drive on Saturday.',
  prompt: 'Why did the author write this?',
  options: [
    { id: 'a', text: 'To inform', feedback: 'Look at the facts again.' },
    { id: 'b', text: 'To entertain', feedback: 'Is it a funny story?' },
  ],
  correctId: 'a',
  mode: 'guided',
  hint: 'Facts tell us something.',
  explanation: 'It shares facts about an event.',
}

describe('SessionStepView unified question UI', () => {
  it('renders the step header pills, title, Cardo bubble and numbered review cards on a briefing', () => {
    const { onAdvance } = render(briefing)

    expect(container.querySelector('[data-step-pill]')?.textContent).toBe('Step 2 of 5')
    expect(container.querySelector('[data-mechanic-pill]')?.textContent).toBe('Mission Briefing')
    expect(container.querySelector('h2')?.textContent).toBe('Welcome, Reporter')
    expect(container.querySelector('[aria-label="Cardo says"]')?.textContent).toContain(
      'Let us read together!',
    )
    const cards = container.querySelectorAll('li')
    expect(cards.length).toBe(2)
    expect(cards[0]!.textContent).toContain('1')
    expect(cards[0]!.textContent).toContain('Look for steps or a story.')
    // Briefing has no reading context, so no reading/answer split.
    expect(container.querySelector('[data-step-context]')).toBeNull()

    const cta = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Start the mission',
    )!
    act(() => cta.click())
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('splits a passage step into reading + answer columns with a warm paper passage', () => {
    render(guidedChoice)
    const contextCol = container.querySelector('[data-step-context]')
    const answersCol = container.querySelector('[data-step-answers]')
    expect(contextCol).not.toBeNull()
    expect(answersCol).not.toBeNull()
    expect(contextCol!.querySelector('.passage')?.textContent).toContain('clean-up drive')
    expect(contextCol!.textContent).toContain('Clean-Up Day')
    expect(answersCol!.querySelector('[role="radiogroup"]')).not.toBeNull()
    expect(container.textContent).toContain('Practice · try again')
    expect(container.querySelector('[data-mechanic-pill]')?.textContent).toBe('Choose 1')
  })

  it('shows three-channel MALI feedback on a guided miss, then TAMA and Continue on the right answer', () => {
    const { onStepResult, onAdvance } = render(guidedChoice)
    const options = () => container.querySelectorAll<HTMLButtonElement>('[role="radio"]')

    act(() => options()[1]!.click())
    const miss = container.querySelector('[data-feedback="incorrect"]')
    expect(miss?.getAttribute('role')).toBe('alert')
    expect(miss?.textContent).toContain('MALI')
    expect(miss?.textContent).toContain('Not quite. Try again!')
    expect(options()[1]!.textContent).toContain('✕')
    expect(onStepResult).not.toHaveBeenCalled()

    act(() => options()[0]!.click())
    const hit = container.querySelector('[data-feedback="correct"]')
    expect(hit?.getAttribute('role')).toBe('status')
    expect(hit?.textContent).toContain('TAMA')
    expect(options()[0]!.textContent).toContain('TAMA')
    expect(onStepResult).toHaveBeenCalledWith({ correctFirstTry: false })

    const next = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.startsWith('Continue'),
    )!
    act(() => next.click())
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('tracks multi-select picks as checkboxes with a live counter', () => {
    const step: SessionStep = {
      id: 'm1',
      kind: 'multi-select',
      prompt: 'Pick the two key details.',
      selectCount: 2,
      items: [
        { id: 'x', text: 'Detail one' },
        { id: 'y', text: 'Detail two' },
        { id: 'z', text: 'Extra detail' },
      ],
      correctIds: ['x', 'y'],
      mode: 'graded',
      hint: 'Who and what.',
      explanation: 'They answer who and what.',
    }
    const { onStepResult } = render(step)
    expect(container.querySelector('[data-mechanic-pill]')?.textContent).toBe('Pick 2 clues')
    expect(container.textContent).toContain('0/2 picked')

    const boxes = () => container.querySelectorAll<HTMLButtonElement>('[role="checkbox"]')
    act(() => boxes()[0]!.click())
    act(() => boxes()[1]!.click())
    expect(boxes()[0]!.getAttribute('aria-checked')).toBe('true')
    expect(container.textContent).toContain('2/2 picked')

    const check = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Check Answer',
    )!
    act(() => check.click())
    expect(onStepResult).toHaveBeenCalledWith({ correctFirstTry: true })
    expect(container.querySelector('[data-feedback="correct"]')).not.toBeNull()
  })
})
