# Effect: Odometer number roll (odometer-number)
Each digit rolls up on its own wheel like a mileage counter and the right-most digits spin fastest.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Build:** each digit is a vertical strip 0 to 9 inside a clipped box; translate the strip. The right-most digit spins through many full turns, the left-most just moves to its value. All land on the same frame with ease-out (cubic or expo). Add 1 to 2 px vertical motion blur while spinning.

**Timing:** 0.8 to 1.5 s for the roll; a 4 to 6 frame overshoot-and-settle (about 6% of a digit height) on landing.

**Sound:** a fast `tick` run that slows with the digits, then one bright `notification` or `impact` on landing.