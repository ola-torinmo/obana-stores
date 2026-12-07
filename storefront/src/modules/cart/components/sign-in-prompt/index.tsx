import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Quiet, optional sign-in note shown BELOW the basket items. Guest checkout
 * works without an account, so this must never feel like a requirement.
 */
const SignInPrompt = () => {
  return (
    <p className="text-sm text-[#636363]">
      Have an account?{" "}
      <LocalizedClientLink
        href="/account"
        className="text-obana-pink-text underline underline-offset-4"
        data-testid="sign-in-button"
      >
        Sign in
      </LocalizedClientLink>{" "}
      to use your saved addresses. No account needed to check out.
    </p>
  )
}

export default SignInPrompt
