import { Script, Widget } from "scripting"

async function preview() {
  try {
    await Widget.preview({ family: "systemMedium" })
  } finally {
    Script.exit()
  }
}
preview()
