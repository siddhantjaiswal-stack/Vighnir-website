// The hours: what the light is like, one after the other.
// key: [azimuth, height in degrees, colour, strength, softness] (azimuth 0 = from behind the camera, 90 = from the right, 180 = through the window)
export const LOOKS = {
  dawn: { env: 'dawn', ei: .80, key: [-52, 15, '#ffae92', 3.9, 7], sky: ['#5d6b93', '#f0b7a4'], expo: 1.12, glow: .09, vig: .40, sat: .96, lift: .003, tint: [1, .985, 1.02], win: '#1a2234' },
  sunny: { env: 'sunny', ei: .95, key: [-50, 24, '#ffd2a0', 8.0, 6], sky: ['#8fb2da', '#f6dfc4'], expo: .82, glow: .10, vig: .34, sat: 1.04, lift: .003, tint: [1.02, 1, .97], win: '#2a323e' },
  white: { env: 'white', ei: 1.0, key: [-128, 50, '#f3f7ff', 2.1, 40], sky: ['#dfe7ee', '#f2f3f1'], expo: .74, glow: .10, vig: .20, sat: 1.0, lift: .004, tint: [.985, 1, 1.02], win: '#2a323e' },
  tube: { env: 'tube', ei: .95, key: [172, 64, '#e8fff0', 1.9, 34], sky: ['#dfe7ee', '#f2f3f1'], expo: .82, glow: .09, vig: .34, sat: .94, lift: .004, tint: [.985, 1.01, .985], win: '#2a323e' },
  noon: { env: 'noon', ei: .30, key: [66, 47, '#fff0d2', 11, 6], sky: ['#9cc4e6', '#f3ead6'], expo: .74, glow: .08, vig: .26, sat: 1.02, lift: .003, tint: [1.01, 1, .98], win: '#2a323e' },
  gold: { env: 'gold', ei: .9, key: [77, 19, '#ffbb70', 7.2, 9], sky: ['#8a93b4', '#f5b877'], expo: .86, glow: .11, vig: .38, sat: .92, lift: .004, tint: [1.01, 1, .98], win: '#2a323e' },
  evening: { env: 'tube', ei: .55, key: [150, 40, '#dff0ea', .55, 30], sky: ['#1b2440', '#4a4a66'], expo: .92, glow: .10, vig: .44, sat: .94, lift: .004, tint: [.99, 1.005, .99], win: '#ffdf9e' },
  cut: { env: 'dusk', ei: 2.2, key: [150, 30, '#6f8ad0', 1.25, 26], sky: ['#141b34', '#38446e'], expo: 1.25, glow: .12, vig: .46, sat: 1.0, lift: .004, tint: [.98, .99, 1.03], win: '#07090f' },
  lamp: { env: 'lamp', ei: 1.0, key: [154, 24, '#3d528a', .16, 30], sky: ['#070a14', '#121629'], expo: 1.08, glow: .11, vig: .46, sat: 1.02, lift: .004, tint: [1.01, 1, .985], win: '#07090f' },
  dial: { env: 'dial', ei: 1.0, key: [154, 24, '#4a5f97', .15, 30], sky: ['#060811', '#10131f'], expo: 1.15, glow: .15, vig: .50, sat: 1.02, lift: .004, tint: [1.0, 1, 1.0], win: '#06070c' },
  clear: { env: 'clear', ei: .95, key: [-46, 33, '#fff0d8', 8.2, 6], sky: ['#a9cbe9', '#f7efe0'], expo: .80, glow: .10, vig: .20, sat: 1.03, lift: .004, tint: [1.0, 1, .99], win: '#39434f' },
};
