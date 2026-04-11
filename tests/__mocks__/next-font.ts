import { vi } from "vitest"

function createFontMock() {
  return () => ({
    className: "mocked-font",
    variable: "--mocked-font",
    style: { fontFamily: "mocked" },
  })
}

vi.mock("next/font/google", () => ({
  Roboto: createFontMock(),
  Noto_Sans: createFontMock(),
  Roboto_Mono: createFontMock(),
}))
