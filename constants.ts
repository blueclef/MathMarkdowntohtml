export const DEFAULT_MARKDOWN = `
# MathMark Demo

Welcome to MathMark! Here you can write Markdown with LaTeX math and see it rendered live.

## Inline Math

The famous quadratic formula is $ax^2 + bx + c = 0$, which has solutions $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$.
You can also write it as $ E=mc^2 $.

## Display Math

Euler's identity is a thing of beauty:
$$ e^{i\\pi} + 1 = 0 $$

Here is the integral form of the Gamma function:
$$ \\Gamma(z) = \\int_0^\\infty t^{z-1}e^{-t}dt $$

## Complex Expressions

Matrices are also supported:
$$
\\begin{pmatrix}
1 & 2 & 3 \\\\
4 & 5 & 6 \\\\
7 & 8 & 9
\\end{pmatrix}
$$

And aligned equations using an \`align\` environment:
$$
\\begin{align}
\\sqrt{37} & = \\sqrt{\\frac{74}{2}} \\\\
& = \\frac{\\sqrt{74}}{\\sqrt{2}} \\\\
& = \\frac{8.602325267}{\\sqrt{2}} \\\\
& \\approx 6.082762530298219
\\end{align}
$$

## Invalid LaTeX
Try writing some invalid LaTeX to see the error handling, like $\\frac{1}}$.
`;
