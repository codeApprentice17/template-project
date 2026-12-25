## Usability

The standard: meaningful user-facing workflows are considered deliberately, using evidence proportionate to the project. Usability review is not a mandatory ceremony for backend-only or infrastructure-only work.

Look for: who uses the app, what they are trying to do, the main workflows and screens, existing feedback or known friction, and whether recent changes made those workflows harder.

<!-- report -->
Review the current user-facing workflows and report:
- The intended users and the important tasks the interface supports, where these can be established from the project.
- Observable friction, confusing labels or navigation, missing feedback, inconsistent interactions, accessibility concerns, and responsive-layout risks.
- The evidence and review method for each finding, its likely impact, and confidence.
- What could not be established without running the app or speaking to users.

Separate observations from interpretations and recommendations. An AI-led source or interface review is not user research. Do not claim to have performed user testing, accessibility testing, or a browser walkthrough unless it actually happened. Change nothing.
<!-- end -->

<!-- adopt -->
Add a proportionate, evidence-led usability review to the development guide and use it when work changes meaningful user-facing workflows. Keep the existing stack, interaction patterns and product decisions unless the owner approves a change.

For relevant work:
- Identify the user, their goal, and the workflow being changed.
- Inspect the existing implementation and any known feedback or earlier findings. Verify older findings against the current app before relying on them.
- Review the affected workflow using the strongest practical method available: source inspection, a running browser walkthrough, keyboard checks, responsive checks, or authorized user feedback.
- Record findings with evidence, method and scope, confidence, likely impact, and a candidate response. Keep facts separate from interpretation.
- Treat recommendations as candidates, not approved requirements. The owner decides what to accept, defer, investigate or reject.
- Include appropriate loading, empty, success and error states; clear feedback; consistent interactions; keyboard access; and phone-sized layouts where relevant.
- Validate the changed workflow and say what was and was not checked.

For backend-only, library or infrastructure work with no material user-workflow effect, record usability as not applicable and explain briefly. Do not invent a UX review to satisfy a checklist.
<!-- end -->

<!-- conform -->
Apply the adopt guidance, and make usability review a documented part of the project's normal feature-development process. Review existing user-facing workflows before making broad navigation, onboarding or interaction changes. Agree with the owner on any change to product behavior or established interaction patterns before implementing it.

Keep the review proportionate:
- A small change needs only a focused review of the affected interaction.
- A new or substantially changed workflow needs an end-to-end review, including relevant loading, empty, success and error states.
- Revisit the broader experience after meaningful navigation or onboarding changes, recurring user feedback, or several substantial feature slices. A broad review after roughly three to five meaningful slices is a useful starting point, not a fixed requirement.

Record evidence, method, scope, confidence, impact and limitations. Distinguish AI-led inspection from actual user feedback or testing. Never claim a test or user-research activity that did not occur. Do not impose usability review on work with no meaningful user-facing effect.
<!-- end -->

<!-- adopt conform -->
Done when:
- [ ] The development guide explains when usability review applies and when it is not applicable.
- [ ] Findings distinguish observed evidence from interpretation and recommendations.
- [ ] AI-led review is not represented as real-user research.
- [ ] The owner retains authority over product and interaction decisions.
- [ ] Review and validation claims accurately state what was and was not done.
<!-- end -->
