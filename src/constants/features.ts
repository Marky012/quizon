/* ===========================================================================
   ROADMAP FLAGS.

   One place to open a teacher- or profile-side feature. The type is `boolean`
   on purpose: type it as the literal `false` and TypeScript narrows the open
   branch to `never`, so the code that waits behind a flag stops being
   type-checked.

   Everything here is CLOSED for now. The student MVP must stay fully usable
   without any of it.
   =========================================================================== */

type FeatureKey = 'teacherSync' | 'profileEdit' | 'switchLearner'

export const FEATURES: Record<FeatureKey, boolean> = {
  teacherSync: false,
  profileEdit: false,
  switchLearner: false,
}

/** Shown in Settings as the public "what's next" list. */
export const ROADMAP = [
  'Lighter mode toggle',
  'Sync to your teacher',
  'Switch learner (teacher-protected)',
  'Edit your profile',
  'Music volume slider',
  'Teacher feedback',
  'More reading passages',
  'Customizable text size',
  'Profile photo',
]
